import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CloudArrowUpIcon, 
  DocumentIcon, 
  PhotoIcon, 
  VideoCameraIcon,
  MusicalNoteIcon,
  ArchiveBoxIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { useDropzone } from 'react-dropzone';
import { fileAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const FileShare = ({ roomId }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [previewFile, setPreviewFile] = useState(null);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchFiles();
  }, [roomId]);

  const fetchFiles = async () => {
    try {
      const response = await fileAPI.getRoomFiles(roomId);
      setFiles(response.data.files);
    } catch (error) {
      toast.error('Failed to fetch files');
    }
  };

  const onDrop = useCallback(async (acceptedFiles) => {
    setUploading(true);
    
    for (const file of acceptedFiles) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('roomId', roomId);
      
      try {
        const response = await fileAPI.upload(formData);
        setFiles(prev => [response.data.file, ...prev]);
        toast.success(`${file.name} uploaded successfully`);
      } catch (error) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    
    setUploading(false);
  }, [roomId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'video/*': ['.mp4', '.webm'],
      'audio/*': ['.mp3', '.wav'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'application/zip': ['.zip'],
      'application/x-rar-compressed': ['.rar']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  const handleDownload = async (file) => {
    try {
      const response = await fileAPI.download(file._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      // Update download count
      setFiles(prev => prev.map(f => 
        f._id === file._id 
          ? { ...f, downloadCount: f.downloadCount + 1 }
          : f
      ));
    } catch (error) {
      toast.error('Failed to download file');
    }
  };

  const handleDelete = async (file) => {
    if (!confirm('Are you sure you want to delete this file?')) return;
    
    try {
      await fileAPI.delete(file._id);
      setFiles(prev => prev.filter(f => f._id !== file._id));
      toast.success('File deleted successfully');
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const handlePreview = (file) => {
    setPreviewFile(file);
  };

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'image':
        return PhotoIcon;
      case 'video':
        return VideoCameraIcon;
      case 'audio':
        return MusicalNoteIcon;
      case 'document':
        return DocumentIcon;
      default:
        return ArchiveBoxIcon;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const FileCard = ({ file, index }) => {
    const Icon = getFileIcon(file.fileType);
    const isOwn = file.uploadedBy._id === user._id;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className="glass-effect-dark rounded-xl p-4 border border-white/10 hover:border-accent-cyan/50 transition-all duration-300"
      >
        <div className="flex items-start space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon className="w-6 h-6 text-white" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-medium truncate">{file.originalName}</h3>
            <p className="text-gray-400 text-sm truncate">{file.uploadedBy.username}</p>
            
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              <span>{formatFileSize(file.fileSize)}</span>
              <span>{formatDate(file.createdAt)}</span>
              <span>{file.downloadCount} downloads</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            {file.fileType === 'image' && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handlePreview(file)}
                className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300"
                title="Preview"
              >
                <EyeIcon className="w-4 h-4" />
              </motion.button>
            )}
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleDownload(file)}
              className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300"
              title="Download"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
            </motion.button>
            
            {(isOwn || user.role === 'admin') && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleDelete(file)}
                className="p-2 rounded-lg glass-effect hover:bg-red-500/20 text-red-400"
                title="Delete"
              >
                <TrashIcon className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Upload Area */}
      <div className="p-4 border-b border-white/10">
        <div
          {...getRootProps()}
          className={`glass-effect-dark rounded-xl p-8 border-2 border-dashed transition-all duration-300 cursor-pointer ${
            isDragActive
              ? 'border-accent-cyan bg-accent-cyan/10'
              : 'border-white/20 hover:border-white/40'
          }`}
        >
          <input {...getInputProps()} />
          
          <div className="text-center">
            {uploading ? (
              <div className="space-y-4">
                <div className="loading-spinner mx-auto"></div>
                <p className="text-gray-400">Uploading files...</p>
              </div>
            ) : (
              <>
                <CloudArrowUpIcon className="w-12 h-12 text-accent-cyan mx-auto mb-4" />
                <p className="text-white font-medium mb-2">
                  {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
                </p>
                <p className="text-gray-400 text-sm mb-4">or click to browse</p>
                <div className="text-xs text-gray-500">
                  Max file size: 10MB • Supported: Images, Videos, Audio, Documents, Archives
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Files List */}
      <div className="flex-1 overflow-y-auto p-4">
        {files.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <ArchiveBoxIcon className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">No files shared yet</p>
              <p className="text-gray-500 text-sm">Upload files to share with participants</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {files.map((file, index) => (
              <FileCard key={file._id} file={file} index={index} />
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setPreviewFile(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-effect-dark rounded-2xl p-4 max-w-4xl max-h-[90vh] overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">{previewFile.originalName}</h3>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-2 rounded-lg glass-effect hover:bg-white/10 text-gray-300"
                >
                  ×
                </button>
              </div>
              
              <div className="bg-white rounded-lg overflow-hidden">
                <img
                  src={`http://localhost:5000/uploads/${previewFile.fileName}`}
                  alt={previewFile.originalName}
                  className="w-full h-auto max-h-[70vh] object-contain"
                />
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-400">
                  {formatFileSize(previewFile.fileSize)} • {formatDate(previewFile.createdAt)}
                </div>
                
                <div className="flex space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDownload(previewFile)}
                    className="px-4 py-2 bg-gradient-to-r from-accent-cyan to-accent-purple rounded-lg text-white text-sm font-medium"
                  >
                    Download
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileShare;
