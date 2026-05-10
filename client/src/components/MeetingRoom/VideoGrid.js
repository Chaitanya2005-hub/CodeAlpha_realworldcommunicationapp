import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { VideoCameraIcon, UserIcon } from '@heroicons/react/24/outline';

const VideoGrid = ({ localVideoRef, isVideoOn, isAudioOn, participants }) => {
  const [localStream, setLocalStream] = useState(null);
  const participantStreams = useRef(new Map());

  useEffect(() => {
    const initializeLocalStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        
        setLocalStream(stream);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Failed to get local media:', error);
      }
    };

    if (isVideoOn || isAudioOn) {
      initializeLocalStream();
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isVideoOn, isAudioOn, localVideoRef]);

  const ParticipantVideo = ({ participant, index }) => {
    const videoRef = useRef(null);
    const [isVideoEnabled, setIsVideoEnabled] = useState(true);
    const [isAudioEnabled, setIsAudioEnabled] = useState(true);

    useEffect(() => {
      // This would be implemented with WebRTC peer connections
      // For now, we'll show a placeholder
    }, [participant]);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1, duration: 0.3 }}
        className="participant-video glass-effect-dark border border-white/10 relative overflow-hidden"
      >
        {/* Video Element */}
        {isVideoEnabled ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-accent-cyan/20 to-accent-purple/20 flex items-center justify-center">
            <UserIcon className="w-16 h-16 text-gray-400" />
          </div>
        )}

        {/* Participant Info */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {participant.username?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <span className="text-white text-sm font-medium">
                {participant.username || 'Unknown User'}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              {!isAudioEnabled && (
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">🔇</span>
                </div>
              )}
              {!isVideoEnabled && (
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">📹</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Host Badge */}
        {participant.role === 'host' && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-accent-purple/20 border border-accent-purple/50 rounded-full">
            <span className="text-accent-purple text-xs font-medium">HOST</span>
          </div>
        )}
      </motion.div>
    );
  };

  const LocalVideo = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="participant-video glass-effect-dark border-2 border-accent-cyan/50 relative overflow-hidden"
    >
      {/* Video Element */}
      {isVideoOn && localStream ? (
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover mirror"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-accent-cyan/20 to-accent-purple/20 flex items-center justify-center">
          <UserIcon className="w-16 h-16 text-gray-400" />
        </div>
      )}

      {/* Local User Info */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">YOU</span>
            </div>
            <span className="text-white text-sm font-medium">You</span>
          </div>
          
          <div className="flex items-center space-x-2">
            {!isAudioOn && (
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">🔇</span>
              </div>
            )}
            {!isVideoOn && (
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">📹</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  // Determine grid layout based on number of participants
  const getGridClass = () => {
    const totalParticipants = participants.length + 1; // +1 for local user
    
    if (totalParticipants <= 2) return 'grid-cols-1 md:grid-cols-2';
    if (totalParticipants <= 4) return 'grid-cols-2';
    if (totalParticipants <= 6) return 'grid-cols-2 md:grid-cols-3';
    if (totalParticipants <= 9) return 'grid-cols-3';
    return 'grid-cols-3 md:grid-cols-4';
  };

  return (
    <div className="h-full p-4">
      <div className={`participant-grid ${getGridClass()} h-full`}>
        {/* Local Video */}
        <LocalVideo />
        
        {/* Participant Videos */}
        {participants.map((participant, index) => (
          <ParticipantVideo
            key={participant.id || index}
            participant={participant}
            index={index + 1}
          />
        ))}
      </div>
      
      {/* Add mirror effect for local video */}
      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
};

export default VideoGrid;
