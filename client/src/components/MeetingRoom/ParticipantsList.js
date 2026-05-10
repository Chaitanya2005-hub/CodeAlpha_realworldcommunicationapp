import React from 'react';
import { motion } from 'framer-motion';
import { 
  UserIcon, 
  MicrophoneIcon, 
  MicrophoneSlashIcon,
  VideoCameraIcon,
  VideoCameraSlashIcon,
  HandRaisedIcon,
  CrownIcon
} from '@heroicons/react/24/outline';

const ParticipantsList = ({ participants, hostId, onClose }) => {
  const getParticipantStatus = (participant) => {
    return {
      isHost: participant.id === hostId || participant.userId === hostId,
      isMuted: !participant.isAudioEnabled,
      isVideoOff: !participant.isVideoEnabled,
      isHandRaised: participant.isHandRaised
    };
  };

  const ParticipantItem = ({ participant, index }) => {
    const status = getParticipantStatus(participant);
    const username = participant.username || participant.userId?.username || 'Unknown User';

    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 transition-colors duration-200"
      >
        {/* Avatar */}
        <div className="relative">
          <div className="w-10 h-10 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">
              {username.charAt(0).toUpperCase()}
            </span>
          </div>
          
          {/* Status indicators */}
          <div className="absolute -bottom-1 -right-1 flex space-x-1">
            {status.isMuted && (
              <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <MicrophoneSlashIcon className="w-2 h-2 text-white" />
              </div>
            )}
            {status.isVideoOff && (
              <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <VideoCameraSlashIcon className="w-2 h-2 text-white" />
              </div>
            )}
            {status.isHandRaised && (
              <div className="w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                <HandRaisedIcon className="w-2 h-2 text-white" />
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <p className="text-white font-medium truncate">{username}</p>
            {status.isHost && (
              <CrownIcon className="w-4 h-4 text-accent-purple flex-shrink-0" />
            )}
          </div>
          
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <span className="flex items-center space-x-1">
              {status.isMuted ? (
                <MicrophoneSlashIcon className="w-3 h-3" />
              ) : (
                <MicrophoneIcon className="w-3 h-3" />
              )}
              <span>{status.isMuted ? 'Muted' : 'Speaking'}</span>
            </span>
            
            <span className="flex items-center space-x-1">
              {status.isVideoOff ? (
                <VideoCameraSlashIcon className="w-3 h-3" />
              ) : (
                <VideoCameraIcon className="w-3 h-3" />
              )}
              <span>{status.isVideoOff ? 'Video Off' : 'Video On'}</span>
            </span>
          </div>
        </div>

        {/* Online Status */}
        <div className="flex items-center">
          <div className={`w-2 h-2 rounded-full ${
            participant.onlineStatus === 'online' 
              ? 'bg-green-400' 
              : participant.onlineStatus === 'away'
              ? 'bg-yellow-400'
              : 'bg-gray-400'
          }`}></div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Participants</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-gray-400 transition-colors duration-200"
          >
            ×
          </button>
        </div>
        
        <div className="flex items-center space-x-2 mt-2 text-sm text-gray-400">
          <UserIcon className="w-4 h-4" />
          <span>{participants.length} participants</span>
        </div>
      </div>

      {/* Participants List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {participants.map((participant, index) => (
            <ParticipantItem
              key={participant.id || participant.userId || index}
              participant={participant}
              index={index}
            />
          ))}
        </div>
        
        {participants.length === 0 && (
          <div className="text-center py-8">
            <UserIcon className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">No participants yet</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span>Online</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <span>Away</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span>Offline</span>
          </div>
          <div className="flex items-center space-x-2">
            <CrownIcon className="w-3 h-3 text-accent-purple" />
            <span>Host</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParticipantsList;
