// server.js - Node.js Backend with Authentication and File Storage
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key-change-in-production'; // Change this in production!

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./documind.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Documents table
    db.run(`
      CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        file_type TEXT NOT NULL,
        content TEXT,
        summary TEXT,
        upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        file_size INTEGER,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Keywords table (many-to-many relationship)
    db.run(`
      CREATE TABLE IF NOT EXISTS document_keywords (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER NOT NULL,
        keyword TEXT NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
      )
    `);

    // Embeddings table
    db.run(`
      CREATE TABLE IF NOT EXISTS document_embeddings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER NOT NULL,
        embedding TEXT NOT NULL,
        FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
      )
    `);

    // File storage table (for actual file content)
    db.run(`
      CREATE TABLE IF NOT EXISTS file_storage (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER NOT NULL,
        file_data TEXT NOT NULL,
        mime_type TEXT,
        FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
      )
    `);
  });
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// ============= AUTH ROUTES =============

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, passwordHash],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Failed to create user' });
        }

        const token = jwt.sign({ id: this.lastID, username }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
          message: 'User created successfully',
          token,
          user: { id: this.lastID, username, email }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    db.get(
      'SELECT * FROM users WHERE username = ?',
      [username],
      async (err, user) => {
        if (err) {
          return res.status(500).json({ error: 'Server error during login' });
        }

        if (!user) {
          return res.status(401).json({ error: 'Invalid username or password' });
        }

        const validPassword = await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
          return res.status(401).json({ error: 'Invalid username or password' });
        }

        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
          message: 'Login successful',
          token,
          user: { id: user.id, username: user.username, email: user.email }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Verify token
app.get('/api/auth/verify', authenticateToken, (req, res) => {
  db.get(
    'SELECT id, username, email FROM users WHERE id = ?',
    [req.user.id],
    (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ user });
    }
  );
});

// ============= DOCUMENT ROUTES =============

// Upload and analyze document
app.post('/api/documents', authenticateToken, async (req, res) => {
  try {
    const { name, fileType, content, summary, keywords, embedding, fileData, mimeType, fileSize } = req.body;
    const userId = req.user.id;

    db.run(
      'INSERT INTO documents (user_id, name, file_type, content, summary, file_size) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, fileType, content, summary, fileSize || 0],
      function(err) {
        if (err) {
          console.error('Error inserting document:', err);
          return res.status(500).json({ error: 'Failed to save document' });
        }

        const documentId = this.lastID;

        // Save keywords
        const keywordStmt = db.prepare('INSERT INTO document_keywords (document_id, keyword) VALUES (?, ?)');
        keywords.forEach(keyword => {
          keywordStmt.run(documentId, keyword);
        });
        keywordStmt.finalize();

        // Save embedding
        db.run(
          'INSERT INTO document_embeddings (document_id, embedding) VALUES (?, ?)',
          [documentId, JSON.stringify(embedding)]
        );

        // Save file data if provided
        if (fileData) {
          db.run(
            'INSERT INTO file_storage (document_id, file_data, mime_type) VALUES (?, ?, ?)',
            [documentId, fileData, mimeType]
          );
        }

        res.status(201).json({
          message: 'Document saved successfully',
          documentId
        });
      }
    );
  } catch (error) {
    console.error('Error saving document:', error);
    res.status(500).json({ error: 'Server error saving document' });
  }
});

// Get all user documents
app.get('/api/documents', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.all(
    'SELECT * FROM documents WHERE user_id = ? ORDER BY upload_date DESC',
    [userId],
    (err, documents) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch documents' });
      }

      // Fetch keywords and embeddings for each document
      const promises = documents.map(doc => {
        return new Promise((resolve) => {
          db.all(
            'SELECT keyword FROM document_keywords WHERE document_id = ?',
            [doc.id],
            (err, keywords) => {
              if (err) {
                resolve({ ...doc, keywords: [], embedding: [] });
                return;
              }

              db.get(
                'SELECT embedding FROM document_embeddings WHERE document_id = ?',
                [doc.id],
                (err, embeddingRow) => {
                  const embedding = embeddingRow ? JSON.parse(embeddingRow.embedding) : [];
                  
                  db.get(
                    'SELECT file_data, mime_type FROM file_storage WHERE document_id = ?',
                    [doc.id],
                    (err, fileRow) => {
                      resolve({
                        ...doc,
                        keywords: keywords.map(k => k.keyword),
                        embedding,
                        thumbnail: fileRow?.file_data,
                        mimeType: fileRow?.mime_type
                      });
                    }
                  );
                }
              );
            }
          );
        });
      });

      Promise.all(promises).then(enrichedDocs => {
        res.json({ documents: enrichedDocs });
      });
    }
  );
});

// Delete document
app.delete('/api/documents/:id', authenticateToken, (req, res) => {
  const documentId = req.params.id;
  const userId = req.user.id;

  // Verify ownership
  db.get(
    'SELECT * FROM documents WHERE id = ? AND user_id = ?',
    [documentId, userId],
    (err, doc) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      if (!doc) {
        return res.status(404).json({ error: 'Document not found or unauthorized' });
      }

      db.run('DELETE FROM documents WHERE id = ?', [documentId], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to delete document' });
        }
        res.json({ message: 'Document deleted successfully' });
      });
    }
  );
});

// Get document count
app.get('/api/documents/count', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.get(
    'SELECT COUNT(*) as count FROM documents WHERE user_id = ?',
    [userId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to get count' });
      }
      res.json({ count: result.count });
    }
  );
});

// Search documents
app.post('/api/documents/search', authenticateToken, (req, res) => {
  const { query } = req.body;
  const userId = req.user.id;

  if (!query) {
    return res.status(400).json({ error: 'Search query required' });
  }

  // Simple text search in content and name
  db.all(
    `SELECT d.*, GROUP_CONCAT(dk.keyword) as keywords
     FROM documents d
     LEFT JOIN document_keywords dk ON d.id = dk.document_id
     WHERE d.user_id = ? AND (d.content LIKE ? OR d.name LIKE ? OR dk.keyword LIKE ?)
     GROUP BY d.id
     ORDER BY d.upload_date DESC`,
    [userId, `%${query}%`, `%${query}%`, `%${query}%`],
    (err, documents) => {
      if (err) {
        return res.status(500).json({ error: 'Search failed' });
      }

      const promises = documents.map(doc => {
        return new Promise((resolve) => {
          db.get(
            'SELECT embedding FROM document_embeddings WHERE document_id = ?',
            [doc.id],
            (err, embeddingRow) => {
              const embedding = embeddingRow ? JSON.parse(embeddingRow.embedding) : [];
              
              db.get(
                'SELECT file_data, mime_type FROM file_storage WHERE document_id = ?',
                [doc.id],
                (err, fileRow) => {
                  resolve({
                    ...doc,
                    keywords: doc.keywords ? doc.keywords.split(',') : [],
                    embedding,
                    thumbnail: fileRow?.file_data,
                    mimeType: fileRow?.mime_type
                  });
                }
              );
            }
          );
        });
      });

      Promise.all(promises).then(enrichedDocs => {
        res.json({ results: enrichedDocs });
      });
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`DocuMind server running on http://localhost:${PORT}`);
  console.log('Ready to accept connections!');
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});
