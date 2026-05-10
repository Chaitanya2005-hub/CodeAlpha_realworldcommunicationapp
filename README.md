# Real-Time Communication & Collaboration Platform

A futuristic, production-grade real-time collaboration platform combining the best features of Zoom, Discord, and Miro.

## Features

- 🎥 Multi-user video conferencing with WebRTC
- 💬 Real-time messaging with Socket.io
- 🖥️ Screen sharing capabilities
- 🎨 Collaborative whiteboard
- 📁 File sharing system
- 🔐 Secure JWT authentication
- 📱 Fully responsive design
- 🌙 Dark mode with glassmorphism UI

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Framer Motion
- WebRTC APIs
- Socket.io-client

### Backend
- Node.js
- Express.js
- Socket.io
- MongoDB
- JWT Authentication

## Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
2. Install server dependencies:
   ```bash
   cd server
   npm install
   ```

3. Install client dependencies:
   ```bash
   cd client
   npm install
   ```

4. Set up environment variables (see `.env.example`)

5. Start the development servers:
   ```bash
   # Server (port 5000)
   cd server && npm start

   # Client (port 3000)
   cd client && npm start
   ```

## Project Structure

```
realworld-communication-platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── hooks/         # Custom hooks
│   │   ├── context/       # React context
│   │   ├── services/      # API services
│   │   └── styles/        # Global styles
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   ├── socket/           # Socket.io handlers
│   └── utils/            # Helper functions
└── README.md
```

## API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Rooms
- `POST /api/rooms/create` - Create meeting room
- `GET /api/rooms/:id` - Get room details
- `POST /api/rooms/join` - Join meeting room

### Messages
- `GET /api/messages/:roomId` - Get room messages
- `POST /api/messages/send` - Send message

## Socket Events

### Client to Server
- `join-room` - Join a meeting room
- `send-message` - Send chat message
- `screen-share` - Start/stop screen sharing
- `whiteboard-draw` - Draw on whiteboard

### Server to Client
- `user-joined` - User joined room
- `user-left` - User left room
- `new-message` - New chat message
- `screen-share-update` - Screen sharing status

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

MIT License
