import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaperAirplaneIcon, FaceSmileIcon, PaperClipIcon } from '@heroicons/react/24/outline';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { messageAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ChatPanel = ({ roomId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  
  const { socket, sendMessage, sendTyping } = useSocket();
  const { user } = useAuth();
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    fetchMessages();
  }, [roomId]);

  useEffect(() => {
    if (socket) {
      socket.on('new-message', handleNewMessage);
      socket.on('user-typing', handleUserTyping);
    }

    return () => {
      if (socket) {
        socket.off('new-message', handleNewMessage);
        socket.off('user-typing', handleUserTyping);
      }
    };
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const response = await messageAPI.getMessages(roomId);
      setMessages(response.data.messages);
    } catch (error) {
      toast.error('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewMessage = (message) => {
    setMessages(prev => [...prev, message]);
  };

  const handleUserTyping = ({ userId, isTyping }) => {
    setTypingUsers(prev => {
      const newSet = new Set(prev);
      if (isTyping) {
        newSet.add(userId);
      } else {
        newSet.delete(userId);
      }
      return newSet;
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    const messageData = {
      roomId,
      content: newMessage.trim(),
      replyTo: replyTo?._id
    };

    try {
      if (socket) {
        sendMessage(roomId, messageData.content, 'text', messageData.replyTo);
      } else {
        await messageAPI.sendMessage(messageData);
        fetchMessages();
      }
      
      setNewMessage('');
      setReplyTo(null);
      sendTyping(roomId, false);
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setNewMessage(value);

    if (!isTyping && value.trim()) {
      setIsTyping(true);
      sendTyping(roomId, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTyping(roomId, false);
    }, 1000);
  };

  const handleReaction = async (messageId, emoji) => {
    try {
      await messageAPI.addReaction(messageId, emoji);
      fetchMessages();
    } catch (error) {
      toast.error('Failed to add reaction');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const Message = ({ message, isReply = false }) => {
    const isOwn = message.senderId._id === user._id;
    const senderName = message.senderId.username || 'Unknown User';

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${isOwn ? 'ml-auto' : 'mr-auto'} max-w-xs lg:max-w-md ${isReply ? 'ml-8' : ''}`}
      >
        {/* Reply indicator */}
        {message.replyTo && (
          <div className="mb-1 px-3 py-1 bg-white/5 rounded-l-lg rounded-r-lg text-xs text-gray-400">
            <span className="font-medium">Replying to {message.replyTo.senderId.username}</span>
            <p className="truncate">{message.replyTo.content}</p>
          </div>
        )}

        <div className={`flex items-end space-x-2 ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
          {!isOwn && (
            <div className="w-8 h-8 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">
                {senderName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          
          <div className={`px-4 py-2 rounded-2xl ${
            isOwn 
              ? 'bg-gradient-to-r from-accent-cyan to-accent-purple text-white' 
              : 'glass-effect-dark text-white'
          }`}>
            {!isOwn && (
              <p className="text-xs text-accent-cyan font-medium mb-1">{senderName}</p>
            )}
            
            <p className="text-sm break-words">{message.content}</p>
            
            {message.isEdited && (
              <p className="text-xs opacity-70 mt-1">(edited)</p>
            )}
            
            <p className="text-xs opacity-70 mt-1">
              {formatTime(message.createdAt)}
            </p>
          </div>
        </div>

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
            {message.reactions.map((reaction, index) => (
              <button
                key={index}
                onClick={() => handleReaction(message._id, reaction.emoji)}
                className="px-2 py-1 bg-white/10 rounded-full text-xs hover:bg-white/20 transition-colors duration-200"
              >
                {reaction.emoji} {reaction.count || 1}
              </button>
            ))}
          </div>
        )}

        {/* Quick Reactions */}
        <div className={`flex gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          {['👍', '❤️', '😂', '👎'].map(emoji => (
            <button
              key={emoji}
              onClick={() => handleReaction(message._id, emoji)}
              className="text-xs hover:scale-110 transition-transform duration-200"
            >
              {emoji}
            </button>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="loading-spinner"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <p className="text-gray-400 mb-2">No messages yet</p>
              <p className="text-gray-500 text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <Message key={message._id || index} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Typing Indicator */}
      <AnimatePresence>
        {typingUsers.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-4 py-2"
          >
            <div className="typing-indicator">
              <span className="text-gray-400 text-sm">
                {Array.from(typingUsers).map(userId => {
                  const user = messages.find(m => m.senderId._id === userId)?.senderId;
                  return user?.username || 'Someone';
                }).join(', ')} 
                {typingUsers.size === 1 ? ' is' : ' are'} typing
              </span>
              <div className="flex space-x-1 ml-2">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply Preview */}
      {replyTo && (
        <div className="px-4 py-2 bg-white/5 border-t border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-xs text-accent-cyan">Replying to {replyTo.senderId.username}</p>
              <p className="text-sm text-gray-300 truncate">{replyTo.content}</p>
            </div>
            <button
              onClick={() => setReplyTo(null)}
              className="ml-2 text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
          >
            <PaperClipIcon className="w-5 h-5" />
          </button>
          
          <button
            type="button"
            className="p-2 text-gray-400 hover:text-white transition-colors duration-200"
          >
            <FaceSmileIcon className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-accent-cyan focus:ring-1 focus:ring-accent-cyan transition-all duration-300 text-white placeholder-gray-500"
            maxLength={1000}
          />
          
          <motion.button
            type="submit"
            disabled={!newMessage.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default ChatPanel;
