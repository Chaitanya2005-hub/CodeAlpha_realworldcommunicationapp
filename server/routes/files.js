const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const File = require('../models/File');
const Room = require('../models/Room');
const { auth } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|mp4|mp3|zip|rar/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, documents, videos, audio, and archives are allowed.'));
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter
});

router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { roomId } = req.body;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isParticipant = room.participants.some(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!room.settings.allowFileShare) {
      return res.status(403).json({ message: 'File sharing is not allowed in this room' });
    }

    const fileType = req.file.mimetype.startsWith('image/') ? 'image' :
                    req.file.mimetype.startsWith('video/') ? 'video' :
                    req.file.mimetype.startsWith('audio/') ? 'audio' :
                    req.file.mimetype.includes('pdf') || req.file.mimetype.includes('document') ? 'document' :
                    'other';

    const file = new File({
      roomId,
      uploadedBy: req.user._id,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      fileType
    });

    await file.save();
    await file.populate('uploadedBy', 'username avatar');

    res.status(201).json({
      message: 'File uploaded successfully',
      file
    });
  } catch (error) {
    console.error('File upload error:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Server error during file upload' });
  }
});

router.get('/room/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isParticipant = room.participants.some(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const files = await File.find({ roomId })
      .populate('uploadedBy', 'username avatar')
      .sort({ createdAt: -1 });

    res.json({ files });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Server error while fetching files' });
  }
});

router.get('/download/:fileId', auth, async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findById(fileId).populate('roomId');
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const isParticipant = file.roomId.participants.some(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!isParticipant && !file.isPublic) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    file.downloadCount += 1;
    await file.save();

    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ message: 'Server error while downloading file' });
  }
});

router.delete('/:fileId', auth, async (req, res) => {
  try {
    const { fileId } = req.params;

    const file = await File.findById(fileId).populate('roomId');
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const isHost = file.roomId.hostId.toString() === req.user._id.toString();
    const isUploader = file.uploadedBy.toString() === req.user._id.toString();

    if (!isHost && !isUploader) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    await File.findByIdAndDelete(fileId);

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ message: 'Server error while deleting file' });
  }
});

module.exports = router;
