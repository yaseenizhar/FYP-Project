import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

const persistAuth = (accessToken, user) => {
  try {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    else localStorage.removeItem('accessToken');
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  } catch {
    // ignore storage errors
  }
};

const clearAuthStorage = () => {
  try {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  } catch {
    // ignore storage errors
  }
};

const readStoredAuth = () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    const rawUser = localStorage.getItem('user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    return { accessToken: accessToken || null, user };
  } catch {
    return { accessToken: null, user: null };
  }
};

const storedAuth = readStoredAuth();

export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue, getState }) => {
  try {
    const token = getState().auth.accessToken;
    if (token) {
      await api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
    }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  } finally {
    clearAuthStorage();
  }
});

export const hydrateAuth = createAsyncThunk('auth/hydrate', async (_, { rejectWithValue }) => {
  const { accessToken } = readStoredAuth();
  if (!accessToken) return rejectWithValue({ silent: true });

  try {
    const res = await api.get('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } });
    return { user: res.data.user, accessToken };
  } catch (err) {
    const status = err.response?.status;
    // If token expired, try refresh-cookie flow once.
    if (status === 401) {
      try {
        const refreshRes = await api.post('/auth/refresh', {});
        const nextToken = refreshRes.data.accessToken;
        const meRes = await api.get('/auth/me', { headers: { Authorization: `Bearer ${nextToken}` } });
        return { user: meRes.data.user || refreshRes.data.user, accessToken: nextToken };
      } catch (refreshErr) {
        const refreshStatus = refreshErr.response?.status;
        if (refreshStatus === 401) {
          clearAuthStorage();
          return rejectWithValue({ unauthorized: true });
        }
        // transient error: keep stored session for next attempt
        const cached = readStoredAuth();
        return rejectWithValue({ transient: true, ...cached });
      }
    }

    // Network/server transient error: keep stored session (do not force logout).
    if (!status) {
      const cached = readStoredAuth();
      return rejectWithValue({ transient: true, ...cached });
    }

    // Any other explicit auth failure
    if (status === 401 || status === 403) {
      clearAuthStorage();
      return rejectWithValue({ unauthorized: true });
    }

    const cached = readStoredAuth();
    return rejectWithValue({ transient: true, ...cached });
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedAuth.user,
    accessToken: storedAuth.accessToken,
    isAuthenticated: Boolean(storedAuth.accessToken && storedAuth.user),
    loading: false,
    hydrating: true,
    error: null,
  },
  reducers: {
    setCredentials: (state, action) => {
      if (action.payload.user) state.user = action.payload.user;
      // Only update token if explicitly provided (not null)
      if (action.payload.accessToken !== null && action.payload.accessToken !== undefined) {
        state.accessToken = action.payload.accessToken;
      }
      state.isAuthenticated = Boolean(state.accessToken && state.user);
      persistAuth(state.accessToken, state.user);
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.hydrating = false;
      clearAuthStorage();
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.hydrating = false;
        persistAuth(state.accessToken, state.user);
      })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.hydrating = false;
        persistAuth(state.accessToken, state.user);
      })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.hydrating = false;
        clearAuthStorage();
      })
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.hydrating = false;
        clearAuthStorage();
      })
      .addCase(hydrateAuth.pending, (state) => {
        state.hydrating = true;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = Boolean(action.payload.user && action.payload.accessToken);
        state.hydrating = false;
        persistAuth(state.accessToken, state.user);
      })
      .addCase(hydrateAuth.rejected, (state, action) => {
        state.hydrating = false;
        const payload = action.payload || {};
        if (payload.unauthorized) {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
          clearAuthStorage();
          return;
        }
        if (payload.transient) {
          // Keep any cached session so a temporary network issue doesn't log the user out.
          if (payload.accessToken) state.accessToken = payload.accessToken;
          if (payload.user) state.user = payload.user;
          state.isAuthenticated = Boolean(state.accessToken && state.user);
        }
      });
  },
});

export const { setCredentials, logout, clearError } = authSlice.actions;
export default authSlice.reducer;
