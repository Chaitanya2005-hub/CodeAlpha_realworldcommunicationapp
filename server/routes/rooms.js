const express = require('express');
const Room = require('../models/Room');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { validateRoom } = require('../middleware/validation');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

router.post('/create', auth, validateRoom, async (req, res) => {
  try {
    const { title, description, maxParticipants, settings } = req.body;

    const room = new Room({
      title: title || 'New Meeting',
      description,
      maxParticipants: maxParticipants || 50,
      hostId: req.user._id,
      participants: [{
        userId: req.user._id,
        role: 'host'
      }],
      settings: {
        allowScreenShare: settings?.allowScreenShare ?? true,
        allowWhiteboard: settings?.allowWhiteboard ?? true,
        allowFileShare: settings?.allowFileShare ?? true,
        requirePassword: settings?.requirePassword ?? false,
        password: settings?.password || ''
      }
    });

    await room.save();
    await room.populate('hostId', 'username email avatar');
    await room.populate('participants.userId', 'username email avatar onlineStatus');

    res.status(201).json({
      message: 'Room created successfully',
      room
    });
  } catch (error) {
    console.error('Room creation error:', error);
    res.status(500).json({ message: 'Server error during room creation' });
  }
});

router.get('/:roomCode', auth, async (req, res) => {
  try {
    const { roomCode } = req.params;

    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() })
      .populate('hostId', 'username email avatar')
      .populate('participants.userId', 'username email avatar onlineStatus');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status === 'ended') {
      return res.status(410).json({ message: 'This meeting has ended' });
    }

    if (room.isLocked && !room.participants.some(p => p.userId.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Room is locked' });
    }

    res.json({ room });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ message: 'Server error while fetching room' });
  }
});

router.post('/join', auth, async (req, res) => {
  try {
    const { roomCode, password } = req.body;

    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status === 'ended') {
      return res.status(410).json({ message: 'This meeting has ended' });
    }

    if (room.settings.requirePassword && room.settings.password !== password) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    if (room.participants.length >= room.maxParticipants) {
      return res.status(403).json({ message: 'Room is full' });
    }

    const isAlreadyParticipant = room.participants.some(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!isAlreadyParticipant) {
      room.participants.push({
        userId: req.user._id,
        role: 'participant'
      });
      await room.save();
    }

    await room.populate('hostId', 'username email avatar');
    await room.populate('participants.userId', 'username email avatar onlineStatus');

    res.json({
      message: 'Joined room successfully',
      room
    });
  } catch (error) {
    console.error('Join room error:', error);
    res.status(500).json({ message: 'Server error while joining room' });
  }
});

router.post('/:roomId/leave', auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    room.participants = room.participants.filter(
      p => p.userId.toString() !== req.user._id.toString()
    );

    if (room.participants.length === 0) {
      room.status = 'ended';
      room.endTime = new Date();
    }

    await room.save();

    res.json({ message: 'Left room successfully' });
  } catch (error) {
    console.error('Leave room error:', error);
    res.status(500).json({ message: 'Server error while leaving room' });
  }
});

router.get('/my-rooms', auth, async (req, res) => {
  try {
    const rooms = await Room.find({
      'participants.userId': req.user._id,
      status: 'active'
    })
    .populate('hostId', 'username email avatar')
    .populate('participants.userId', 'username email avatar onlineStatus')
    .sort({ createdAt: -1 });

    res.json({ rooms });
  } catch (error) {
    console.error('Get my rooms error:', error);
    res.status(500).json({ message: 'Server error while fetching rooms' });
  }
});

module.exports = router;
