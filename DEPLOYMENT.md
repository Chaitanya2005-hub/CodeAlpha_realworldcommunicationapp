# Deployment Guide

## Production Deployment

This guide covers deploying the Real-Time Communication Platform to production environments.

## Prerequisites

- Node.js 16+ 
- MongoDB 4.4+
- SSL certificate (for HTTPS)
- Domain name
- Cloud server (AWS, DigitalOcean, Heroku, etc.)

## Environment Setup

### 1. Server Configuration

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx (Reverse Proxy)
sudo apt install nginx -y
```

### 2. Application Setup

```bash
# Clone repository
git clone <your-repo-url>
cd realworld-communicationapp

# Install dependencies
cd server && npm install --production
cd ../client && npm install --production

# Build frontend
cd client && npm run build
```

### 3. Environment Variables

Create production environment files:

**Server `.env`:**
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/communication-platform-prod
JWT_SECRET=your-super-secure-production-jwt-secret
JWT_EXPIRE=7d
CORS_ORIGIN=https://yourdomain.com
UPLOAD_MAX_SIZE=10485760
UPLOAD_PATH=./uploads
```

**Client `.env`:**
```env
REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_SERVER_URL=https://yourdomain.com
```

### 4. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## Nginx Configuration

Create `/etc/nginx/sites-available/communication-platform`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Frontend
    location / {
        root /path/to/realworld-communicationapp/client/build;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.IO
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # File uploads
    client_max_body_size 10M;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/communication-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## PM2 Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'communication-platform',
    script: './server/server.js',
    cwd: '/path/to/realworld-communicationapp',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G'
  }]
};
```

Start the application:
```bash
# Create logs directory
mkdir -p logs

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
```

## Database Setup

### MongoDB Security

```bash
# Connect to MongoDB
mongo

# Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "secure-password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})

# Enable authentication in /etc/mongod.conf
sudo nano /etc/mongod.conf
# Add:
# security:
#   authorization: enabled

# Restart MongoDB
sudo systemctl restart mongod
```

### Database Indexes

Create indexes for better performance:

```javascript
// Connect to your database
mongo communication-platform-prod

// Create indexes
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "username": 1 }, { unique: true })
db.rooms.createIndex({ "roomCode": 1 }, { unique: true })
db.messages.createIndex({ "roomId": 1, "createdAt": -1 })
db.files.createIndex({ "roomId": 1, "createdAt": -1 })
```

## Monitoring and Logging

### 1. Application Monitoring

```bash
# Install monitoring tools
npm install -g pm2-logrotate
pm2 install pm2-server-monit

# Configure log rotation
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
pm2 set pm2-logrotate:compress true
```

### 2. System Monitoring

Install basic monitoring:

```bash
# Install htop and iotop
sudo apt install htop iotop -y

# Monitor system resources
htop
iotop
```

### 3. Log Management

```bash
# View application logs
pm2 logs

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# View MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

## Security Hardening

### 1. Firewall Setup

```bash
# Install UFW
sudo apt install ufw -y

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow essential services
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'

# Enable firewall
sudo ufw enable
```

### 2. Security Headers

Add to Nginx configuration:

```nginx
# Security headers
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
```

### 3. Rate Limiting

The application already includes rate limiting, but you can add additional Nginx rate limiting:

```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

server {
    # Apply to API routes
    location /api {
        limit_req zone=api burst=20 nodelay;
        # ... other config
    }
}
```

## Backup Strategy

### 1. Database Backup

Create backup script `/home/user/backup-mongodb.sh`:

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/user/backups"
DB_NAME="communication-platform-prod"

# Create backup directory
mkdir -p $BACKUP_DIR

# Create backup
mongodump --db $DB_NAME --out $BACKUP_DIR/backup_$DATE

# Compress backup
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz -C $BACKUP_DIR backup_$DATE

# Remove uncompressed backup
rm -rf $BACKUP_DIR/backup_$DATE

# Keep only last 7 days of backups
find $BACKUP_DIR -name "backup_*.tar.gz" -mtime +7 -delete

echo "Backup completed: backup_$DATE.tar.gz"
```

Make it executable and add to crontab:
```bash
chmod +x /home/user/backup-mongodb.sh
crontab -e
# Add: 0 2 * * * /home/user/backup-mongodb.sh
```

### 2. File Backup

```bash
# Backup uploaded files
tar -czf /home/user/backups/files_$(date +%Y%m%d).tar.gz /path/to/realworld-communicationapp/server/uploads
```

## Performance Optimization

### 1. Enable Gzip Compression

Add to Nginx configuration:

```nginx
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_proxied expired no-cache no-store private must-revalidate auth;
gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript;
```

### 2. Browser Caching

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 3. Database Optimization

```javascript
// MongoDB configuration optimizations
db.adminCommand({
  setParameter: 1,
  wiredTigerConcurrentReadTransactions: 128
})
```

## Scaling Considerations

### 1. Horizontal Scaling

- Use load balancer (Nginx, HAProxy)
- Multiple app servers behind load balancer
- Shared session storage (Redis)
- Database replication

### 2. CDN Integration

```nginx
# Serve static assets from CDN
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Access-Control-Allow-Origin "*";
}
```

### 3. Microservices Architecture

Consider splitting into:
- Authentication service
- Room management service
- Chat service
- File storage service
- Video signaling service

## Troubleshooting

### Common Issues

1. **Socket.IO Connection Issues**
   ```bash
   # Check if port 5000 is accessible
   telnet yourdomain.com 5000
   
   # Check PM2 logs
   pm2 logs
   ```

2. **Database Connection Issues**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongod
   
   # Test connection
   mongo --eval "db.adminCommand('ismaster')"
   ```

3. **SSL Certificate Issues**
   ```bash
   # Test SSL configuration
   sudo nginx -t
   
   # Renew certificate
   sudo certbot renew
   ```

4. **High Memory Usage**
   ```bash
   # Check memory usage
   free -h
   
   # Restart PM2 processes
   pm2 restart all
   ```

### Performance Monitoring

```bash
# Monitor system resources
top
htop
iotop

# Monitor application
pm2 monit

# Check Nginx status
sudo systemctl status nginx
```

## Maintenance

### Regular Tasks

1. **Weekly**
   - Check logs for errors
   - Monitor disk space
   - Update security patches

2. **Monthly**
   - Review backup integrity
   - Update dependencies
   - Performance analysis

3. **Quarterly**
   - Security audit
   - Capacity planning
   - Disaster recovery testing

### Update Process

```bash
# Update application
git pull origin main
cd server && npm install --production
cd ../client && npm install --production && npm run build

# Restart application
pm2 restart all

# Verify deployment
curl -f https://yourdomain.com/api || echo "Health check failed"
```

This deployment guide provides a comprehensive setup for production deployment with security, monitoring, and scalability considerations.
