# Setup Guide

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd realworld-communicationapp
```

### 2. Backend Setup

```bash
cd server
npm install
```

#### Environment Variables

Create a `.env` file in the server directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/communication-platform
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
UPLOAD_MAX_SIZE=10485760
UPLOAD_PATH=./uploads
```

#### Start MongoDB

Make sure MongoDB is running on your system:

```bash
# For MongoDB Community Server
mongod

# For MongoDB Atlas (cloud)
# Update MONGODB_URI in .env with your Atlas connection string
```

#### Start Backend Server

```bash
# Development
npm run dev

# Production
npm start
```

### 3. Frontend Setup

```bash
cd client
npm install
```

#### Environment Variables

Create a `.env` file in the client directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SERVER_URL=http://localhost:5000
```

#### Start Frontend

```bash
npm start
```

## Running the Application

1. Start MongoDB
2. Start the backend server (`cd server && npm start`)
3. Start the frontend (`cd client && npm start`)

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Features

### ✅ Completed Features

- **Authentication System**
  - User registration and login
  - JWT token authentication
  - Secure password hashing

- **Meeting Rooms**
  - Create and join meeting rooms
  - Room codes for easy access
  - Room settings and permissions
  - Participant management

- **Real-time Communication**
  - WebRTC video conferencing
  - Audio/video controls
  - Screen sharing
  - Real-time chat with reactions
  - Typing indicators

- **Collaborative Tools**
  - Interactive whiteboard with drawing tools
  - File sharing with preview
  - Participant list with status indicators
  - Hand raise functionality

- **User Experience**
  - Modern glassmorphism UI
  - Dark theme with neon accents
  - Responsive design for mobile/tablet
  - Smooth animations and transitions

### 🚧 Advanced Features (Optional Implementation)

- AI meeting summaries
- Background blur and virtual backgrounds
- Meeting recording
- Live captions
- Advanced moderation tools
- Integration with calendar systems

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info

### Room Endpoints

- `POST /api/rooms/create` - Create new room
- `GET /api/rooms/:roomCode` - Get room details
- `POST /api/rooms/join` - Join room
- `POST /api/rooms/:roomId/leave` - Leave room
- `GET /api/rooms/my-rooms` - Get user's rooms

### Message Endpoints

- `GET /api/messages/:roomId` - Get room messages
- `POST /api/messages/send` - Send message
- `POST /api/messages/:messageId/reactions` - Add reaction

### File Endpoints

- `POST /api/files/upload` - Upload file
- `GET /api/files/room/:roomId` - Get room files
- `GET /api/files/download/:fileId` - Download file
- `DELETE /api/files/:fileId` - Delete file

## Socket Events

### Client to Server

- `join-room` - Join a meeting room
- `send-message` - Send chat message
- `typing` - Send typing indicator
- `screen-share-start` - Start screen sharing
- `screen-share-stop` - Stop screen sharing
- `whiteboard-draw` - Draw on whiteboard
- `video-toggle` - Toggle video
- `audio-toggle` - Toggle audio
- `hand-raise` - Raise/lower hand

### Server to Client

- `user-joined` - User joined room
- `user-left` - User left room
- `new-message` - New chat message
- `user-typing` - User typing indicator
- `screen-share-started` - Screen sharing started
- `screen-share-stopped` - Screen sharing stopped
- `whiteboard-update` - Whiteboard update
- `video-toggled` - Video status changed
- `audio-toggled` - Audio status changed
- `hand-raised` - Hand raise status
- `online-users` - Updated online users list

## Deployment

### Production Deployment

1. **Backend Deployment**
   ```bash
   cd server
   npm install --production
   NODE_ENV=production npm start
   ```

2. **Frontend Deployment**
   ```bash
   cd client
   npm run build
   # Deploy the build/ folder to your web server
   ```

3. **Environment Variables**
   - Update all environment variables for production
   - Use a secure JWT secret
   - Configure proper CORS origins
   - Set up HTTPS

### Docker Deployment

```dockerfile
# Dockerfile for backend
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

```dockerfile
# Dockerfile for frontend
FROM node:16-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in .env
   - Verify network connectivity

2. **CORS Issues**
   - Check CORS_ORIGIN in server .env
   - Ensure frontend URL is correct

3. **Socket Connection Issues**
   - Verify server is running
   - Check firewall settings
   - Ensure correct port configuration

4. **File Upload Issues**
   - Check upload directory permissions
   - Verify file size limits
   - Ensure sufficient disk space

### Debug Mode

Enable debug logging:

```bash
# Backend
DEBUG=* npm run dev

# Frontend
REACT_APP_DEBUG=true npm start
```

## Security Considerations

- Change default JWT secret in production
- Implement rate limiting
- Use HTTPS in production
- Validate all user inputs
- Implement proper file upload validation
- Use environment variables for sensitive data

## Performance Optimization

- Implement CDN for static assets
- Use Redis for session storage
- Optimize database queries
- Implement caching strategies
- Use compression middleware
- Optimize bundle size

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
