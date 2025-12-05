# DocuMind Deployment Guide

Guide for deploying DocuMind to production.

## Prerequisites

- A server (VPS, cloud instance, etc.)
- Domain name (optional but recommended)
- SSL certificate (Let's Encrypt recommended)
- Node.js 14+ installed on server

## Option 1: Deploy with Docker (Recommended)

Coming soon! Docker configuration will be added in a future update.

## Option 2: Manual Deployment

### 1. Prepare Your Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install nginx
sudo apt install -y nginx

# Install certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

### 2. Clone/Upload Your Application

```bash
# Create app directory
sudo mkdir -p /var/www/documind
cd /var/www/documind

# Upload your files or clone from git
# scp -r documind-app/ user@yourserver:/var/www/documind/
```

### 3. Configure Backend

```bash
cd /var/www/documind/backend

# Install dependencies
npm install --production

# Create .env file
cp .env.example .env
nano .env
```

Update `.env` with production values:
```env
PORT=3000
NODE_ENV=production
JWT_SECRET=<generate-secure-random-string>
ALLOWED_ORIGINS=https://yourdomain.com
```

Generate a secure JWT secret:
```bash
openssl rand -base64 32
```

### 4. Setup PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the application
cd /var/www/documind/backend
pm2 start server.js --name documind-api

# Configure PM2 to start on boot
pm2 startup systemd
pm2 save
```

### 5. Configure Nginx

Create nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/documind
```

Add this configuration:
```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/documind/frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/documind /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. Setup SSL with Let's Encrypt

```bash
# Get SSL certificates
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Follow the prompts
# Certbot will automatically configure nginx for HTTPS
```

### 7. Update Frontend Configuration

Edit `/var/www/documind/frontend/app.js`:
```javascript
const API_URL = 'https://api.yourdomain.com/api';
```

### 8. Configure Firewall

```bash
# Allow HTTP and HTTPS
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

### 9. Test Your Deployment

Visit:
- `https://yourdomain.com` - Frontend
- `https://api.yourdomain.com/api/health` - Backend health check (add this endpoint)

## Option 3: Deploy to Cloud Platforms

### Heroku

1. Create `Procfile` in backend directory:
```
web: node server.js
```

2. Deploy:
```bash
heroku create documind-api
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

### DigitalOcean App Platform

1. Connect your GitHub repository
2. Configure build settings:
   - Build Command: `npm install`
   - Run Command: `node server.js`
3. Set environment variables in the dashboard

### AWS (Elastic Beanstalk)

1. Install EB CLI:
```bash
pip install awsebcli
```

2. Initialize and deploy:
```bash
eb init
eb create documind-production
eb deploy
```

### Vercel (Frontend Only)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy frontend:
```bash
cd frontend
vercel --prod
```

## Post-Deployment Checklist

- [ ] Change JWT_SECRET to a secure random string
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure CORS for your domain
- [ ] Set up database backups
- [ ] Configure log rotation
- [ ] Set up monitoring (PM2, New Relic, etc.)
- [ ] Configure error tracking (Sentry, etc.)
- [ ] Test all functionality
- [ ] Set up regular security updates
- [ ] Configure rate limiting
- [ ] Set up CDN for static assets (optional)

## Monitoring and Maintenance

### View PM2 Logs
```bash
pm2 logs documind-api
pm2 monit
```

### Backup Database
```bash
# Create backup script
cat > /usr/local/bin/backup-documind.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/documind"
mkdir -p $BACKUP_DIR
cp /var/www/documind/backend/documind.db $BACKUP_DIR/documind-$(date +%Y%m%d-%H%M%S).db
# Keep only last 30 days
find $BACKUP_DIR -name "documind-*.db" -mtime +30 -delete
EOF

chmod +x /usr/local/bin/backup-documind.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-documind.sh
```

### Update Application
```bash
cd /var/www/documind
# Pull latest changes or upload new files
cd backend
npm install
pm2 restart documind-api
```

### Monitor Disk Space
```bash
df -h
du -sh /var/www/documind/backend/documind.db
```

## Security Best Practices

1. **Keep System Updated**
```bash
sudo apt update && sudo apt upgrade -y
```

2. **Use Strong JWT Secret**
- At least 32 characters
- Randomly generated
- Never commit to version control

3. **Enable Rate Limiting**
Add to server.js:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

4. **Regular Backups**
- Daily database backups
- Store backups off-server
- Test restore procedures

5. **Monitor Logs**
- Check PM2 logs regularly
- Set up alerts for errors
- Monitor unusual activity

## Troubleshooting

### Application Won't Start
```bash
pm2 logs documind-api --lines 100
pm2 restart documind-api
```

### Database Locked
```bash
# Stop the application
pm2 stop documind-api

# Remove lock file
rm /var/www/documind/backend/documind.db-journal

# Restart
pm2 start documind-api
```

### High Memory Usage
```bash
# Check PM2 status
pm2 status

# Restart application
pm2 restart documind-api
```

### SSL Certificate Renewal
```bash
# Test renewal
sudo certbot renew --dry-run

# Force renewal if needed
sudo certbot renew --force-renewal
```

## Performance Optimization

1. **Enable Compression**
Already configured in nginx example above

2. **Database Optimization**
```sql
-- Run periodically
VACUUM;
ANALYZE;
```

3. **Implement Caching**
Consider adding Redis for session storage and caching

4. **CDN for Static Assets**
Use Cloudflare or similar for frontend assets

5. **Database Connection Pooling**
For high traffic, implement connection pooling

## Scaling Considerations

- Use PostgreSQL instead of SQLite for production
- Implement Redis for session management
- Use load balancer for multiple instances
- Consider S3 for file storage instead of database
- Implement CDN for global distribution

## Support

For deployment issues:
- Check nginx error logs: `/var/log/nginx/error.log`
- Check PM2 logs: `pm2 logs`
- Check system logs: `journalctl -xe`

Good luck with your deployment! 🚀
