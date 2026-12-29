require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
// express-mongo-sanitize is incompatible with Express 5 (sets req.query which is read-only)
// Using a custom sanitizer instead
const mongoSanitize = (req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) delete obj[key];
      else if (typeof obj[key] === 'object') sanitize(obj[key]);
    }
    return obj;
  };
  sanitize(req.body);
  next();
};
const morgan = require('morgan');

const connectDB = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const AppError = require('./utils/appError');
const initSocket = require('./sockets/chatSocket');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const chatRoutes = require('./routes/chatRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const rentalBookingRoutes = require('./routes/rentalBookingRoutes');
const rentalVehicleRoutes = require('./routes/rentalVehicleRoutes');
const rentalRoutes = require('./routes/rentalRoutes');
const testRoutes = require('./routes/testRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, credentials: true },
});

initSocket(io);
app.set('io', io);

app.use(helmet({
  contentSecurityPolicy: false, // CSP handled by frontend (Vite)
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10kb' }));
app.use(mongoSanitize);
app.use('/uploads', express.static(require('path').join(__dirname, 'public/uploads')));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

const authLimiter    = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false, message: { status: 'error', message: 'Too many requests, please try again later.' } });
const generalLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, message: { status: 'error', message: 'Too many requests.' } });
app.use('/api/auth', authLimiter);
app.use('/api', generalLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/rental-bookings', rentalBookingRoutes);
app.use('/api/rental-vehicles', rentalVehicleRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/', testRoutes);
const colors = require('colors');



if (process.env.NODE_ENV === 'production') {
  const path = require('path');
  const clientPath = path.join(__dirname, '../client/dist');
  app.use(express.static(clientPath));
  app.get('/*splat', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}


app.all('/{*splat}', (req, res, next) => next(new AppError(`Route ${req.originalUrl} not found.`, 404)));
app.use(errorHandler);

connectDB().then(() => {
  server.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`.bgBlue.black);
  });
});
