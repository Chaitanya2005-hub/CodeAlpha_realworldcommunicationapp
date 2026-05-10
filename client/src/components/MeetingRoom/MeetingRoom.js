import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  VideoCameraIcon, 
  VideoCameraSlashIcon,
  MicrophoneIcon,
  MicrophoneSlashIcon,
  ShareIcon,
  ShareIcon as ShareStopIcon,
  PencilSquareIcon,
  DocumentIcon,
  UsersIcon,
  HandRaisedIcon,
  ArrowLeftOnRectangleIcon,
  Cog6ToothIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { roomAPI } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

// Components
import VideoGrid from './VideoGrid';
import ChatPanel from './ChatPanel';
import Whiteboard from './Whiteboard';
import FileShare from './FileShare';
import ParticipantsList from './ParticipantsList';
import AdvancedFeatures from './AdvancedFeatures';
import SettingsPanel from './SettingsPanel';

const MeetingRoom = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinRoom, leaveRoom, onlineUsers, currentRoom } = useSocket();
  
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('video');
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const localVideoRef = useRef(null);
  const screenShareRef = useRef(null);
  const peerConnections = useRef(new Map());

  useEffect(() => {
    const initializeRoom = async () => {
      try {
        const response = await roomAPI.get(roomCode);
        setRoom(response.data.room);
        
        if (socket) {
          joinRoom(roomCode);
        }
      } catch (error) {
        toast.error('Failed to join room');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    initializeRoom();

    return () => {
      if (socket) {
        leaveRoom();
      }
    };
  }, [roomCode, socket, joinRoom, leaveRoom, navigate]);

  useEffect(() => {
    if (currentRoom) {
      setRoom(currentRoom);
    }
  }, [currentRoom]);

  const handleLeaveRoom = async () => {
    try {
      if (room) {
        await roomAPI.leave(room._id);
      }
      leaveRoom();
      navigate('/dashboard');
    } catch (error) {
      console.error('Leave room error:', error);
      navigate('/dashboard');
    }
  };

  const toggleVideo = () => {
    const newState = !isVideoOn;
    setIsVideoOn(newState);
    
    if (socket && room) {
      socket.emit('video-toggle', { roomId: room._id, isEnabled: newState });
    }
  };

  const toggleAudio = () => {
    const newState = !isAudioOn;
    setIsAudioOn(newState);
    
    if (socket && room) {
      socket.emit('audio-toggle', { roomId: room._id, isEnabled: newState });
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        if (screenShareRef.current) {
          screenShareRef.current.srcObject = stream;
        }
        
        setIsScreenSharing(true);
        
        if (socket && room) {
          socket.emit('screen-share-start', { roomId: room._id });
        }
        
        stream.getVideoTracks()[0].addEventListener('ended', () => {
          setIsScreenSharing(false);
          if (socket && room) {
            socket.emit('screen-share-stop', { roomId: room._id });
          }
        });
      } catch (error) {
        toast.error('Failed to start screen sharing');
      }
    } else {
      setIsScreenSharing(false);
      if (socket && room) {
        socket.emit('screen-share-stop', { roomId: room._id });
      }
    }
  };

  const toggleHand = () => {
    const newState = !isHandRaised;
    setIsHandRaised(newState);
    
    if (socket && room) {
      socket.emit('hand-raise', { roomId: room._id, isRaised: newState });
    }
  };

  const getTabIcon = (tab) => {
    switch (tab) {
      case 'video':
        return VideoCameraIcon;
      case 'chat':
        return DocumentIcon;
      case 'whiteboard':
        return PencilSquareIcon;
      case 'files':
        return DocumentIcon;
      case 'advanced':
        return SparklesIcon;
      default:
        return VideoCameraIcon;
    }
  };

  const getTabName = (tab) => {
    switch (tab) {
      case 'video':
        return 'Video';
      case 'chat':
        return 'Chat';
      case 'whiteboard':
        return 'Whiteboard';
      case 'files':
        return 'Files';
      case 'advanced':
        return 'Advanced';
      default:
        return 'Video';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Room not found</h2>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg flex flex-col">
      {/* Header */}
      <div className="glass-effect-dark border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-white">{room.title}</h1>
            <span className="px-3 py-1 bg-accent-cyan/20 text-accent-cyan rounded-full text-sm font-medium">
              {room.roomCode}
            </span>
            <div className="flex items-center space-x-2 text-gray-400">
              <UsersIcon className="w-4 h-4" />
              <span className="text-sm">{onlineUsers.length} participants</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowParticipants(!showParticipants)}
              className={`p-2 rounded-lg transition-all duration-300 ${
                showParticipants 
                  ? 'bg-accent-cyan/20 text-accent-cyan' 
                  : 'glass-effect hover:bg-white/10'
              }`}
            >
              <UsersIcon className="w-5 h-5" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300 transition-all duration-300"
            >
              <Cog6ToothIcon className="w-5 h-5" />
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLeaveRoom}
              className="p-2 rounded-lg glass-effect hover:bg-red-500/20 text-red-400 transition-all duration-300"
            >
              <ArrowLeftOnRectangleIcon className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Main Content */}
        <div className={`flex-1 flex flex-col ${showParticipants ? 'mr-80' : ''}`}>
          {/* Video/Screen Share Area */}
          <div className="flex-1 relative bg-dark-secondary">
            {isScreenSharing ? (
              <video
                ref={screenShareRef}
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            ) : (
              <VideoGrid
                localVideoRef={localVideoRef}
                isVideoOn={isVideoOn}
                isAudioOn={isAudioOn}
                participants={onlineUsers}
              />
            )}
            
            {/* Screen Share Indicator */}
            {isScreenSharing && (
              <div className="absolute top-4 left-4 px-3 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm font-medium">
                Screen Sharing Active
              </div>
            )}
            
            {/* Hand Raise Indicator */}
            {isHandRaised && (
              <div className="absolute top-4 right-4 px-3 py-2 bg-yellow-500/20 border border-yellow-500/50 rounded-lg text-yellow-400 text-sm font-medium flex items-center space-x-2">
                <HandRaisedIcon className="w-4 h-4" />
                <span>Hand Raised</span>
              </div>
            )}
          </div>

          {/* Control Panel */}
          <div className="glass-effect-dark border-t border-white/10 p-4">
            {/* Tab Navigation */}
            <div className="flex items-center justify-center space-x-2 mb-4">
              {['video', 'chat', 'whiteboard', 'files', 'advanced'].map((tab) => {
                const Icon = getTabIcon(tab);
                return (
                  <motion.button
                    key={tab}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 ${
                      activeTab === tab
                        ? 'bg-gradient-to-r from-accent-cyan to-accent-purple text-white'
                        : 'glass-effect hover:bg-white/10 text-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{getTabName(tab)}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Meeting Controls */}
            <div className="flex items-center justify-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleVideo}
                className={`control-button ${isVideoOn ? '' : 'danger'}`}
              >
                {isVideoOn ? (
                  <VideoCameraIcon className="w-6 h-6" />
                ) : (
                  <VideoCameraSlashIcon className="w-6 h-6" />
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleAudio}
                className={`control-button ${isAudioOn ? '' : 'danger'}`}
              >
                {isAudioOn ? (
                  <MicrophoneIcon className="w-6 h-6" />
                ) : (
                  <MicrophoneSlashIcon className="w-6 h-6" />
                )}
              </motion.button>

              {room.settings.allowScreenShare && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleScreenShare}
                  className={`control-button ${isScreenSharing ? 'danger' : ''}`}
                >
                  {isScreenSharing ? (
                    <ShareStopIcon className="w-6 h-6" />
                  ) : (
                    <ShareIcon className="w-6 h-6" />
                  )}
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleHand}
                className={`control-button ${isHandRaised ? 'bg-yellow-500/20 text-yellow-400' : ''}`}
              >
                <HandRaisedIcon className="w-6 h-6" />
              </motion.button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="glass-effect-dark border-t border-white/10 h-96">
            {activeTab === 'chat' && <ChatPanel roomId={room._id} />}
            {activeTab === 'whiteboard' && room.settings.allowWhiteboard && (
              <Whiteboard roomId={room._id} />
            )}
            {activeTab === 'files' && room.settings.allowFileShare && (
              <FileShare roomId={room._id} />
            )}
            {activeTab === 'advanced' && (
              <AdvancedFeatures roomId={room._id} localVideoRef={localVideoRef} />
            )}
          </div>
        </div>

        {/* Participants Sidebar */}
        {showParticipants && (
          <motion.div
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            className="w-80 glass-effect-dark border-l border-white/10"
          >
            <ParticipantsList
              participants={onlineUsers}
              hostId={room.hostId}
              onClose={() => setShowParticipants(false)}
            />
          </motion.div>
        )}
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsPanel roomId={room._id} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};

export default MeetingRoom;
