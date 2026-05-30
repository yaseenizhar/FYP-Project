const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { createNotification } = require('../controllers/notificationController');
const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');

const onlineUsers = new Map();

const initSocket = (io) => {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id);
      if (!user || user.isBanned) return next(new Error('Unauthorized'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);
    io.emit('user_online', { userId });

    socket.on('join_conversation', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('send_message', async ({ conversationId, text }) => {
      if (!text?.trim()) return;

      const conversation = await Conversation.findById(conversationId);
      if (!conversation) return;
      if (!conversation.participants.map(String).includes(userId)) return;

      const message = await Message.create({
        conversation: conversationId,
        sender: socket.user._id,
        text: text.trim(),
      });

      await message.populate('sender', 'name avatar');

      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: text.trim(),
        lastMessageAt: new Date(),
      });

      io.to(conversationId).emit('message_received', message);

      const receiverId = conversation.participants.find((p) => p.toString() !== userId);
      if (receiverId) {
        await createNotification({
          user: receiverId,
          type: 'new_message',
          message: `New message from ${socket.user.name}`,
          link: `/chat/${conversationId}`,
        });

        const receiverSocketId = onlineUsers.get(receiverId.toString());
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('notification', {
            type: 'new_message',
            message: `New message from ${socket.user.name}`,
          });
        }
      }
    });

    socket.on('typing', ({ conversationId }) => {
      socket.to(conversationId).emit('typing', { userId, name: socket.user.name });
    });

    socket.on('stop_typing', ({ conversationId }) => {
      socket.to(conversationId).emit('stop_typing', { userId });
    });

    socket.on('mark_read', async ({ conversationId }) => {
      await Message.updateMany(
        { conversation: conversationId, sender: { $ne: socket.user._id }, read: false },
        { read: true }
      );
      socket.to(conversationId).emit('messages_read', { conversationId, readBy: userId });
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(userId);
      io.emit('user_offline', { userId });
    });
  });
};

module.exports = initSocket;
