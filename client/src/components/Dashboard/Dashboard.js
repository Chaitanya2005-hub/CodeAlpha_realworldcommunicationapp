import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  PlusIcon, 
  VideoCameraIcon, 
  UserGroupIcon, 
  ClockIcon,
  ArrowRightIcon,
  MicrophoneIcon,
  ShareIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { roomAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [roomData, setRoomData] = useState({
    title: '',
    description: '',
    maxParticipants: 50,
    settings: {
      allowScreenShare: true,
      allowWhiteboard: true,
      allowFileShare: true,
      requirePassword: false,
      password: ''
    }
  });
  const [isCreating, setIsCreating] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMyRooms();
  }, []);

  const fetchMyRooms = async () => {
    try {
      const response = await roomAPI.getMyRooms();
      setRooms(response.data.rooms);
    } catch (error) {
      toast.error('Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      const response = await roomAPI.create(roomData);
      toast.success('Room created successfully!');
      setShowCreateRoom(false);
      setRoomData({
        title: '',
        description: '',
        maxParticipants: 50,
        settings: {
          allowScreenShare: true,
          allowWhiteboard: true,
          allowFileShare: true,
          requirePassword: false,
          password: ''
        }
      });
      fetchMyRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create room');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = (roomCode) => {
    navigate(`/room/${roomCode}`);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const features = [
    { icon: VideoCameraIcon, title: 'HD Video', description: 'Crystal clear video quality' },
    { icon: MicrophoneIcon, title: 'Clear Audio', description: 'Noise cancellation technology' },
    { icon: ShareIcon, title: 'Screen Share', description: 'Share your screen instantly' },
    { icon: DocumentTextIcon, title: 'File Sharing', description: 'Share documents and media' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold gradient-text mb-4">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-gray-400 text-lg">
            Start or join a meeting to collaborate with your team
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-2 gap-6 mb-12"
        >
          <motion.div
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowCreateRoom(true)}
            className="glass-effect-dark rounded-2xl p-8 border border-white/10 cursor-pointer hover:border-accent-cyan/50 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-xl flex items-center justify-center">
                <PlusIcon className="w-6 h-6 text-white" />
              </div>
              <ArrowRightIcon className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Create New Room</h3>
            <p className="text-gray-400">Start a new meeting with custom settings</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="glass-effect-dark rounded-2xl p-8 border border-white/10 cursor-pointer hover:border-accent-purple/50 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-accent-purple to-electric-blue rounded-xl flex items-center justify-center">
                <VideoCameraIcon className="w-6 h-6 text-white" />
              </div>
              <ArrowRightIcon className="w-5 h-5 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Join with Code</h3>
            <p className="text-gray-400">Enter a room code to join an existing meeting</p>
          </motion.div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Platform Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="glass-effect-dark rounded-xl p-6 border border-white/10"
                >
                  <Icon className="w-8 h-8 text-accent-cyan mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Recent Rooms */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-white mb-6">Your Recent Rooms</h2>
          {rooms.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, index) => (
                <motion.div
                  key={room._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="glass-effect-dark rounded-xl p-6 border border-white/10 hover:border-accent-cyan/50 transition-all duration-300"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white truncate">{room.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      room.status === 'active' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {room.status}
                    </span>
                  </div>
                  
                  {room.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{room.description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                    <div className="flex items-center space-x-1">
                      <UserGroupIcon className="w-4 h-4" />
                      <span>{room.participants.length} participants</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <ClockIcon className="w-4 h-4" />
                      <span>{formatDate(room.createdAt)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-accent-cyan font-mono text-sm">{room.roomCode}</span>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleJoinRoom(room.roomCode)}
                      className="px-4 py-2 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white text-sm font-medium hover:shadow-neon-cyan transition-all duration-300"
                    >
                      {room.status === 'active' ? 'Join' : 'View'}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="glass-effect-dark rounded-xl p-12 border border-white/10 text-center">
              <VideoCameraIcon className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No rooms yet</h3>
              <p className="text-gray-400 mb-6">Create your first meeting room to get started</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowCreateRoom(true)}
                className="px-6 py-3 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white font-medium hover:shadow-neon-cyan transition-all duration-300"
              >
                Create Room
              </motion.button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Create Room Modal */}
      {showCreateRoom && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setShowCreateRoom(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-effect-dark rounded-2xl p-8 border border-white/10 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold gradient-text mb-6">Create New Room</h2>
            
            <form onSubmit={handleCreateRoom} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Room Title
                </label>
                <input
                  type="text"
                  value={roomData.title}
                  onChange={(e) => setRoomData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white placeholder-gray-500"
                  placeholder="Meeting title"
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={roomData.description}
                  onChange={(e) => setRoomData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white placeholder-gray-500 resize-none"
                  placeholder="Meeting description"
                  rows={3}
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Max Participants
                </label>
                <select
                  value={roomData.maxParticipants}
                  onChange={(e) => setRoomData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white"
                >
                  <option value={10}>10 participants</option>
                  <option value={25}>25 participants</option>
                  <option value={50}>50 participants</option>
                  <option value={100}>100 participants</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roomData.settings.allowScreenShare}
                    onChange={(e) => setRoomData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, allowScreenShare: e.target.checked }
                    }))}
                    className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
                  />
                  <span className="text-gray-300">Allow screen sharing</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roomData.settings.allowWhiteboard}
                    onChange={(e) => setRoomData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, allowWhiteboard: e.target.checked }
                    }))}
                    className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
                  />
                  <span className="text-gray-300">Enable whiteboard</span>
                </label>

                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roomData.settings.allowFileShare}
                    onChange={(e) => setRoomData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, allowFileShare: e.target.checked }
                    }))}
                    className="w-4 h-4 text-accent-cyan bg-white/5 border-white/10 rounded focus:ring-accent-cyan focus:ring-1"
                  />
                  <span className="text-gray-300">Allow file sharing</span>
                </label>
              </div>

              <div className="flex space-x-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreateRoom(false)}
                  className="flex-1 py-3 bg-white/10 border border-white/20 rounded-lg text-white font-medium hover:bg-white/20 transition-all duration-300"
                >
                  Cancel
                </motion.button>
                
                <motion.button
                  type="submit"
                  disabled={isCreating || !roomData.title}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 py-3 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white font-medium hover:shadow-neon-cyan transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? (
                    <div className="flex items-center justify-center">
                      <div className="loading-spinner w-5 h-5 mr-2"></div>
                      Creating...
                    </div>
                  ) : (
                    'Create Room'
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
