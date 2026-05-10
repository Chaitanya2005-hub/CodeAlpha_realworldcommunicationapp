import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
        toast.error(error.message || 'Connection error');
      });

      newSocket.on('user-joined', (data) => {
        toast.success(`${data.user.username} joined the meeting`);
        setOnlineUsers(prev => [...prev, data.user]);
      });

      newSocket.on('user-left', (data) => {
        toast(`${data.user.username} left the meeting`, {
          icon: '👋'
        });
        setOnlineUsers(prev => prev.filter(user => user.id !== data.user.id));
      });

      newSocket.on('new-message', (message) => {
        // This will be handled by the chat component
      });

      newSocket.on('user-typing', (data) => {
        // This will be handled by the chat component
      });

      newSocket.on('screen-share-started', (data) => {
        toast(`${data.username} started screen sharing`);
      });

      newSocket.on('screen-share-stopped', (data) => {
        toast('Screen sharing stopped');
      });

      newSocket.on('whiteboard-update', (data) => {
        // This will be handled by the whiteboard component
      });

      newSocket.on('video-toggled', (data) => {
        // This will be handled by the video component
      });

      newSocket.on('audio-toggled', (data) => {
        // This will be handled by the video component
      });

      newSocket.on('hand-raised', (data) => {
        if (data.isRaised) {
          toast(`${data.username} raised hand ✋`);
        } else {
          toast(`${data.username} lowered hand`);
        }
      });

      newSocket.on('online-users', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('room-joined', (data) => {
        setCurrentRoom(data.room);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [token]);

  const joinRoom = (roomCode, password = '') => {
    if (socket) {
      socket.emit('join-room', { roomCode, password });
    }
  };

  const leaveRoom = () => {
    if (socket && currentRoom) {
      socket.emit('leave-room', { roomId: currentRoom._id });
      setCurrentRoom(null);
      setOnlineUsers([]);
    }
  };

  const sendMessage = (roomId, content, messageType = 'text', replyTo = null) => {
    if (socket) {
      socket.emit('send-message', { roomId, content, messageType, replyTo });
    }
  };

  const sendTyping = (roomId, isTyping) => {
    if (socket) {
      socket.emit('typing', { roomId, isTyping });
    }
  };

  const startScreenShare = (roomId) => {
    if (socket) {
      socket.emit('screen-share-start', { roomId });
    }
  };

  const stopScreenShare = (roomId) => {
    if (socket) {
      socket.emit('screen-share-stop', { roomId });
    }
  };

  const sendWhiteboardData = (roomId, drawData) => {
    if (socket) {
      socket.emit('whiteboard-draw', { roomId, drawData });
    }
  };

  const toggleVideo = (roomId, isEnabled) => {
    if (socket) {
      socket.emit('video-toggle', { roomId, isEnabled });
    }
  };

  const toggleAudio = (roomId, isEnabled) => {
    if (socket) {
      socket.emit('audio-toggle', { roomId, isEnabled });
    }
  };

  const raiseHand = (roomId, isRaised) => {
    if (socket) {
      socket.emit('hand-raise', { roomId, isRaised });
    }
  };

  const value = {
    socket,
    onlineUsers,
    currentRoom,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    startScreenShare,
    stopScreenShare,
    sendWhiteboardData,
    toggleVideo,
    toggleAudio,
    raiseHand
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
