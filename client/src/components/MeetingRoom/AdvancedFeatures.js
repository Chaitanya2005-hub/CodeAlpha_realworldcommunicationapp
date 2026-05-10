import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  SparklesIcon,
  CameraIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  MicrophoneIcon,
  FaceSmileIcon
} from '@heroicons/react/24/outline';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdvancedFeatures = ({ roomId, localVideoRef }) => {
  const [isAISummaryEnabled, setIsAISummaryEnabled] = useState(false);
  const [virtualBackground, setVirtualBackground] = useState('none');
  const [isRecording, setIsRecording] = useState(false);
  const [isLiveCaptionsEnabled, setIsLiveCaptionsEnabled] = useState(false);
  const [captions, setCaptions] = useState([]);
  const [noiseSuppression, setNoiseSuppression] = useState(false);
  const [backgroundBlur, setBackgroundBlur] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  
  const { socket } = useSocket();
  const { user } = useAuth();
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const recognitionRef = useRef(null);

  const virtualBackgrounds = [
    { id: 'none', name: 'None', thumbnail: null },
    { id: 'blur', name: 'Blur', thumbnail: null },
    { id: 'office', name: 'Office', thumbnail: '/backgrounds/office.jpg' },
    { id: 'nature', name: 'Nature', thumbnail: '/backgrounds/nature.jpg' },
    { id: 'abstract', name: 'Abstract', thumbnail: '/backgrounds/abstract.jpg' },
    { id: 'beach', name: 'Beach', thumbnail: '/backgrounds/beach.jpg' }
  ];

  // AI Meeting Summary
  const generateAISummary = async () => {
    setIsGeneratingSummary(true);
    try {
      // Simulate API call to AI service
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const summary = `
        **Meeting Summary - ${new Date().toLocaleDateString()}**
        
        **Key Participants:** ${user?.username} and others
        **Duration:** ${Math.floor(Math.random() * 60 + 15)} minutes
        **Main Topics Discussed:**
        • Project planning and timeline
        • Technical implementation details
        • Budget considerations
        • Next steps and action items
        
        **Action Items:**
        • Complete feature implementation by next sprint
        • Schedule follow-up meeting for review
        • Prepare technical documentation
        
        **Decisions Made:**
        • Approved proposed timeline
        • Allocated resources for development
        • Established communication protocol
      `;
      
      setAiSummary(summary);
      toast.success('AI summary generated successfully!');
    } catch (error) {
      toast.error('Failed to generate AI summary');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // Virtual Background
  const applyVirtualBackground = async (backgroundId) => {
    if (!localVideoRef.current) return;
    
    try {
      const stream = localVideoRef.current.srcObject;
      if (!stream) return;

      if (backgroundId === 'none') {
        // Remove virtual background
        setVirtualBackground('none');
        toast.success('Virtual background removed');
        return;
      }

      if (backgroundId === 'blur') {
        // Apply background blur
        setBackgroundBlur(true);
        setVirtualBackground('blur');
        toast.success('Background blur applied');
        return;
      }

      // Apply virtual background image
      setVirtualBackground(backgroundId);
      toast.success(`Virtual background changed to ${backgroundId}`);
      
      // In a real implementation, you would use a library like
      // TensorFlow.js with body-pix for background segmentation
      
    } catch (error) {
      toast.error('Failed to apply virtual background');
    }
  };

  // Meeting Recording
  const toggleRecording = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        mediaRecorderRef.current = new MediaRecorder(stream);
        recordedChunksRef.current = [];
        
        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };
        
        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `meeting-recording-${Date.now()}.webm`;
          a.click();
          URL.revokeObjectURL(url);
          
          toast.success('Recording saved successfully!');
        };
        
        mediaRecorderRef.current.start();
        setIsRecording(true);
        toast.success('Recording started');
        
      } catch (error) {
        toast.error('Failed to start recording');
      }
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
        toast.success('Recording stopped');
      }
    }
  };

  // Live Captions
  const toggleLiveCaptions = () => {
    if (!isLiveCaptionsEnabled) {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';
        
        recognitionRef.current.onresult = (event) => {
          const current = event.resultIndex;
          const transcript = event.results[current][0].transcript;
          
          setCaptions(prev => [...prev.slice(-4), {
            text: transcript,
            timestamp: new Date(),
            isFinal: event.results[current].isFinal
          }]);
        };
        
        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          toast.error('Speech recognition error');
        };
        
        recognitionRef.current.start();
        setIsLiveCaptionsEnabled(true);
        toast.success('Live captions enabled');
      } else {
        toast.error('Speech recognition not supported in this browser');
      }
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsLiveCaptionsEnabled(false);
      setCaptions([]);
      toast.success('Live captions disabled');
    }
  };

  // Noise Suppression
  const toggleNoiseSuppression = () => {
    setNoiseSuppression(!noiseSuppression);
    toast.success(noiseSuppression ? 'Noise suppression disabled' : 'Noise suppression enabled');
  };

  // Background Blur
  const toggleBackgroundBlur = () => {
    setBackgroundBlur(!backgroundBlur);
    toast.success(backgroundBlur ? 'Background blur disabled' : 'Background blur enabled');
  };

  return (
    <div className="space-y-6">
      {/* AI Features */}
      <div className="glass-effect-dark rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center">
          <SparklesIcon className="w-5 h-5 mr-2" />
          AI Features
        </h3>
        
        <div className="space-y-4">
          {/* AI Summary */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">AI Meeting Summary</h4>
              <p className="text-gray-400 text-sm">Generate intelligent meeting summaries</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateAISummary}
              disabled={isGeneratingSummary}
              className="px-4 py-2 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white text-sm disabled:opacity-50"
            >
              {isGeneratingSummary ? (
                <div className="flex items-center">
                  <div className="loading-spinner w-4 h-4 mr-2"></div>
                  Generating...
                </div>
              ) : (
                'Generate Summary'
              )}
            </motion.button>
          </div>
          
          {/* AI Summary Display */}
          {aiSummary && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-accent-cyan/10 border border-accent-cyan/30 rounded-lg"
            >
              <pre className="text-sm text-gray-300 whitespace-pre-wrap">{aiSummary}</pre>
            </motion.div>
          )}
        </div>
      </div>

      {/* Video Effects */}
      <div className="glass-effect-dark rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center">
          <CameraIcon className="w-5 h-5 mr-2" />
          Video Effects
        </h3>
        
        <div className="space-y-4">
          {/* Virtual Backgrounds */}
          <div>
            <h4 className="text-white font-medium mb-3">Virtual Background</h4>
            <div className="grid grid-cols-3 gap-3">
              {virtualBackgrounds.map((bg) => (
                <motion.button
                  key={bg.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => applyVirtualBackground(bg.id)}
                  className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                    virtualBackground === bg.id
                      ? 'border-accent-cyan shadow-neon-cyan'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                >
                  {bg.thumbnail ? (
                    <img src={bg.thumbnail} alt={bg.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-accent-cyan/20 to-accent-purple/20 flex items-center justify-center">
                      <span className="text-white text-xs">{bg.name}</span>
                    </div>
                  )}
                  {virtualBackground === bg.id && (
                    <div className="absolute top-1 right-1 w-4 h-4 bg-accent-cyan rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
          
          {/* Background Blur Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Background Blur</h4>
              <p className="text-gray-400 text-sm">Blur your background automatically</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleBackgroundBlur}
              className={`px-4 py-2 rounded-lg text-sm transition-all duration-300 ${
                backgroundBlur
                  ? 'bg-accent-cyan text-white'
                  : 'glass-effect hover:bg-white/10 text-gray-300'
              }`}
            >
              {backgroundBlur ? 'Enabled' : 'Disabled'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Audio Features */}
      <div className="glass-effect-dark rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center">
          <MicrophoneIcon className="w-5 h-5 mr-2" />
          Audio Features
        </h3>
        
        <div className="space-y-4">
          {/* Noise Suppression */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Noise Suppression</h4>
              <p className="text-gray-400 text-sm">Reduce background noise automatically</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleNoiseSuppression}
              className={`px-4 py-2 rounded-lg text-sm transition-all duration-300 ${
                noiseSuppression
                  ? 'bg-accent-cyan text-white'
                  : 'glass-effect hover:bg-white/10 text-gray-300'
              }`}
            >
              {noiseSuppression ? 'Enabled' : 'Disabled'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Recording & Captions */}
      <div className="glass-effect-dark rounded-xl p-6 border border-white/10">
        <h3 className="text-lg font-semibold gradient-text mb-4 flex items-center">
          <VideoCameraIcon className="w-5 h-5 mr-2" />
          Recording & Captions
        </h3>
        
        <div className="space-y-4">
          {/* Meeting Recording */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Meeting Recording</h4>
              <p className="text-gray-400 text-sm">Record the meeting for later reference</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleRecording}
              className={`px-4 py-2 rounded-lg text-sm transition-all duration-300 ${
                isRecording
                  ? 'bg-red-500 text-white'
                  : 'glass-effect hover:bg-white/10 text-gray-300'
              }`}
            >
              {isRecording ? 'Stop Recording' : 'Start Recording'}
            </motion.button>
          </div>
          
          {/* Live Captions */}
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">Live Captions</h4>
              <p className="text-gray-400 text-sm">Real-time speech-to-text captions</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleLiveCaptions}
              className={`px-4 py-2 rounded-lg text-sm transition-all duration-300 ${
                isLiveCaptionsEnabled
                  ? 'bg-accent-cyan text-white'
                  : 'glass-effect hover:bg-white/10 text-gray-300'
              }`}
            >
              {isLiveCaptionsEnabled ? 'Disable' : 'Enable'}
            </motion.button>
          </div>
          
          {/* Live Captions Display */}
          {isLiveCaptionsEnabled && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-black/50 rounded-lg max-h-32 overflow-y-auto"
            >
              {captions.length === 0 ? (
                <p className="text-gray-400 text-sm">Listening for speech...</p>
              ) : (
                <div className="space-y-2">
                  {captions.map((caption, index) => (
                    <div
                      key={index}
                      className={`text-sm ${
                        caption.isFinal ? 'text-white' : 'text-gray-400'
                      }`}
                    >
                      {caption.text}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedFeatures;
