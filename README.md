# DocuMind - AI Document Analyzer

A full-stack document management system with AI-powered search, user authentication, and persistent cloud storage.

## Features

### 🔐 Authentication & Security
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Secure session management

### 📁 Document Management
- Upload documents, images, and data files
- Support for: PDF, DOC, DOCX, TXT, MD, PNG, JPG, JPEG, GIF, WEBP, CSV, JSON, XML, YAML
- ZIP file extraction and batch processing
- Persistent cloud storage
- Document deletion with ownership verification

### 🤖 AI-Powered Features
- Semantic search using vector embeddings
- OCR simulation for images
- Keyword extraction
- Content analysis
- Related document suggestions

### 💾 Database
- SQLite database for production-ready storage
- User accounts with isolated document spaces
- Relationships between users, documents, keywords, and embeddings

## Tech Stack

**Backend:**
- Node.js + Express
- SQLite3
- JWT for authentication
- bcrypt for password hashing
- Multer for file uploads

**Frontend:**
- Vanilla JavaScript (no framework dependencies)
- Modern ES6+ features
- JSZip for ZIP file handling
- Responsive design

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The server will run on `http://localhost:3000`

For development with auto-reload:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Serve the files using any static server. For example:

**Using Python:**
```bash
python3 -m http.server 8080
```

**Using Node.js http-server:**
```bash
npx http-server -p 8080
```

**Using VS Code Live Server:**
Just right-click on `index.html` and select "Open with Live Server"

3. Open your browser to `http://localhost:8080`

## Project Structure

```
documind-app/
├── backend/
│   ├── server.js          # Express server with API routes
│   ├── package.json       # Backend dependencies
│   └── documind.db        # SQLite database (created automatically)
└── frontend/
    ├── index.html         # Main HTML with auth UI
    ├── app.js            # Frontend JavaScript with API integration
    └── (JSZip loaded from CDN)
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/verify` - Verify token validity

### Documents
- `POST /api/documents` - Upload and save document
- `GET /api/documents` - Get all user documents
- `DELETE /api/documents/:id` - Delete document
- `GET /api/documents/count` - Get document count
- `POST /api/documents/search` - Search documents

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Documents Table
```sql
CREATE TABLE documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  content TEXT,
  summary TEXT,
  upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  file_size INTEGER,
  FOREIGN KEY (user_id) REFERENCES users (id)
)
```

### Additional Tables
- `document_keywords` - Many-to-many relationship for keywords
- `document_embeddings` - Vector embeddings for semantic search
- `file_storage` - Binary file data and thumbnails

## Usage

### First Time Setup

1. **Register an Account**
   - Open the app in your browser
   - Click "Register" tab
   - Enter username, email, and password
   - Click "Create Account"

2. **Upload Documents**
   - Click the upload area or drag and drop files
   - Supported formats: documents, images, data files, ZIP archives
   - Watch the progress bar as files are analyzed
   - Files are automatically saved to your account

3. **Search Documents**
   - Enter search terms in the search box
   - Click "AI Search" or press Enter
   - View results with relevance scores
   - See keyword matches and highlighted terms

### Subsequent Visits

- Login with your username and password
- All your previously uploaded documents will load automatically
- Continue uploading, searching, and managing your documents

## Security Considerations

### For Production Deployment

1. **Change the JWT Secret**
   - In `server.js`, update the `JWT_SECRET` variable
   - Use a long, random string (32+ characters)

2. **Use HTTPS**
   - Deploy behind a reverse proxy (nginx/Apache)
   - Enable SSL/TLS certificates
   - Update API_URL in `app.js` to use HTTPS

3. **Environment Variables**
   - Move sensitive config to `.env` file
   - Use `dotenv` package to load variables
   - Never commit `.env` to version control

4. **Database Security**
   - For production, consider PostgreSQL or MySQL
   - Implement connection pooling
   - Regular backups

5. **CORS Configuration**
   - Update CORS settings in `server.js`
   - Restrict to specific origins in production

6. **Rate Limiting**
   - Add rate limiting middleware
   - Prevent abuse and DDoS attacks

## Customization

### Changing the Port

**Backend** (server.js):
```javascript
const PORT = 3000; // Change this
```

**Frontend** (app.js):
```javascript
const API_URL = 'http://localhost:3000/api'; // Update port here
```

### Adjusting File Size Limits

In `server.js`:
```javascript
app.use(express.json({ limit: '50mb' })); // Change size limit
```

### Customizing AI Analysis

Edit the analysis functions in `app.js`:
- `processImageFile()` - Modify OCR simulation
- `processDataFile()` - Adjust data parsing
- `analyzeDocument()` - Customize document analysis

## Troubleshooting

### "Network error" on login/register
- Ensure backend server is running on port 3000
- Check console for CORS errors
- Verify API_URL in `app.js` matches your backend URL

### Documents not loading
- Check browser console for errors
- Verify token is stored in localStorage
- Ensure database file has write permissions

### File upload fails
- Check file size limits
- Ensure supported file format
- Verify server disk space

### Database errors
- Delete `documind.db` to reset (WARNING: deletes all data)
- Check file permissions on database file
- Ensure SQLite3 is properly installed

## Development

### Adding New File Types

1. Update accept attribute in HTML:
```html
accept=".pdf,.doc,.newtype"
```

2. Add processing logic in `app.js`:
```javascript
if (ext === 'newtype') {
  // Process new file type
}
```

3. Update ZIP extraction filter in both frontend and backend

### Enhancing Search

- Implement actual vector embeddings (OpenAI, Cohere, etc.)
- Add full-text search using SQLite FTS
- Implement fuzzy matching
- Add search filters (date, file type, etc.)

## License

MIT License - Feel free to use and modify for your projects

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the browser console for errors
3. Check server logs for backend issues
4. Ensure all dependencies are installed

## Future Enhancements

- [ ] Real AI integration (OpenAI, Claude API)
- [ ] File preview functionality
- [ ] Collaborative document sharing
- [ ] Advanced search filters
- [ ] Export search results
- [ ] Document version control
- [ ] Mobile app version
- [ ] Integration with cloud storage (S3, Google Drive)
