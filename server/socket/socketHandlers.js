const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Room = require('../models/Room');
const Message = require('../models/Message');

const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return next(new Error('User not found'));
    }

    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
};

const initializeSocket = (io) => {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.username} (${socket.id})`);

    socket.on('join-room', async (data) => {
      try {
        const { roomCode, password } = data;

        const room = await Room.findOne({ roomCode: roomCode.toUpperCase() })
          .populate('participants.userId', 'username avatar onlineStatus');

        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        if (room.status === 'ended') {
          socket.emit('error', { message: 'This meeting has ended' });
          return;
        }

        if (room.settings.requirePassword && room.settings.password !== password) {
          socket.emit('error', { message: 'Incorrect password' });
          return;
        }

        if (room.participants.length >= room.maxParticipants) {
          socket.emit('error', { message: 'Room is full' });
          return;
        }

        const isAlreadyParticipant = room.participants.some(
          p => p.userId.toString() === socket.user._id.toString()
        );

        if (!isAlreadyParticipant) {
          room.participants.push({
            userId: socket.user._id,
            role: 'participant'
          });
          await room.save();
        }

        socket.join(room._id.toString());
        socket.currentRoom = room._id.toString();

        socket.user.onlineStatus = 'online';
        await socket.user.save();

        socket.to(room._id.toString()).emit('user-joined', {
          user: {
            id: socket.user._id,
            username: socket.user.username,
            avatar: socket.user.avatar,
            onlineStatus: 'online'
          },
          room
        });

        socket.emit('room-joined', { room, user: socket.user });

        const onlineUsers = room.participants.filter(p => 
          p.userId && p.userId.onlineStatus === 'online'
        );

        socket.emit('online-users', onlineUsers);

      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    socket.on('send-message', async (data) => {
      try {
        const { roomId, content, messageType = 'text', replyTo } = data;

        const room = await Room.findById(roomId);
        if (!room) {
          socket.emit('error', { message: 'Room not found' });
          return;
        }

        const isParticipant = room.participants.some(
          p => p.userId.toString() === socket.user._id.toString()
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        const message = new Message({
          roomId,
          senderId: socket.user._id,
          content,
          messageType,
          replyTo
        });

        await message.save();
        await message.populate('senderId', 'username avatar');
        await message.populate('replyTo', 'content senderId');

        io.to(roomId).emit('new-message', message);

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing', (data) => {
      const { roomId, isTyping } = data;
      socket.to(roomId).emit('user-typing', {
        userId: socket.user._id,
        username: socket.user.username,
        isTyping
      });
    });

    socket.on('screen-share-start', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('screen-share-started', {
        userId: socket.user._id,
        username: socket.user.username
      });
    });

    socket.on('screen-share-stop', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('screen-share-stopped', {
        userId: socket.user._id
      });
    });

    socket.on('whiteboard-draw', (data) => {
      const { roomId, drawData } = data;
      socket.to(roomId).emit('whiteboard-update', {
        userId: socket.user._id,
        drawData
      });
    });

    socket.on('video-toggle', (data) => {
      const { roomId, isEnabled } = data;
      socket.to(roomId).emit('video-toggled', {
        userId: socket.user._id,
        isEnabled
      });
    });

    socket.on('audio-toggle', (data) => {
      const { roomId, isEnabled } = data;
      socket.to(roomId).emit('audio-toggled', {
        userId: socket.user._id,
        isEnabled
      });
    });

    socket.on('hand-raise', (data) => {
      const { roomId, isRaised } = data;
      socket.to(roomId).emit('hand-raised', {
        userId: socket.user._id,
        username: socket.user.username,
        isRaised
      });
    });

    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.username} (${socket.id})`);

      if (socket.currentRoom) {
        try {
          const room = await Room.findById(socket.currentRoom);
          
          if (room) {
            socket.to(socket.currentRoom).emit('user-left', {
              user: {
                id: socket.user._id,
                username: socket.user.username
              }
            });

            room.participants = room.participants.filter(
              p => p.userId.toString() !== socket.user._id.toString()
            );

            if (room.participants.length === 0) {
              room.status = 'ended';
              room.endTime = new Date();
            }

            await room.save();
          }
        } catch (error) {
          console.error('Disconnect error:', error);
        }
      }

      socket.user.onlineStatus = 'offline';
      socket.user.lastSeen = new Date();
      await socket.user.save();
    });
  });
};

module.exports = { initializeSocket };
