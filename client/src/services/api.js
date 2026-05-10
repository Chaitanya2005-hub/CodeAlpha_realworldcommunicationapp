import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password) => api.post('/auth/register', { username, email, password }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const roomAPI = {
  create: (roomData) => api.post('/rooms/create', roomData),
  get: (roomCode) => api.get(`/rooms/${roomCode}`),
  join: (roomCode, password) => api.post('/rooms/join', { roomCode, password }),
  leave: (roomId) => api.post(`/rooms/${roomId}/leave`),
  getMyRooms: () => api.get('/rooms/my-rooms'),
};

export const messageAPI = {
  getMessages: (roomId, page = 1, limit = 50) => 
    api.get(`/messages/${roomId}?page=${page}&limit=${limit}`),
  sendMessage: (messageData) => api.post('/messages/send', messageData),
  addReaction: (messageId, emoji) => 
    api.post(`/messages/${messageId}/reactions`, { emoji }),
  editMessage: (messageId, content) => 
    api.put(`/messages/${messageId}`, { content }),
  deleteMessage: (messageId) => 
    api.delete(`/messages/${messageId}`),
};

export const fileAPI = {
  upload: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/files/upload', formData, config);
  },
  getRoomFiles: (roomId) => api.get(`/files/room/${roomId}`),
  download: (fileId) => api.get(`/files/download/${fileId}`, { responseType: 'blob' }),
  delete: (fileId) => api.delete(`/files/${fileId}`),
};

export default api;
