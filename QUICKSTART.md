# DocuMind Quick Start Guide

Get up and running in 5 minutes!

## Step 1: Install Node.js
If you don't have Node.js installed, download it from https://nodejs.org/

## Step 2: Start the Backend

Open a terminal and run:

```bash
cd backend
npm install
npm start
```

You should see:
```
DocuMind server running on http://localhost:3000
Ready to accept connections!
```

**Keep this terminal window open!**

## Step 3: Start the Frontend

Open a **NEW** terminal window and run:

```bash
cd frontend
python3 -m http.server 8080
```

Or if you prefer Node.js:
```bash
npx http-server -p 8080
```

## Step 4: Open Your Browser

Go to: **http://localhost:8080**

## Step 5: Create an Account

1. Click the "Register" tab
2. Enter:
   - Username: (choose any username)
   - Email: (your email)
   - Password: (min 6 characters)
3. Click "Create Account"

**You're in!** 🎉

## Step 6: Upload Your First Document

1. Click the upload area or drag files
2. Upload any combination of:
   - Documents: PDF, DOC, DOCX, TXT, MD
   - Images: PNG, JPG, GIF, WEBP
   - Data files: CSV, JSON, XML, YAML
   - ZIP archives containing any of the above

3. Watch the progress bar as files are analyzed
4. Files are automatically saved to your account

## Step 7: Search Your Documents

1. Type a search query in the search box
2. Click "AI Search" or press Enter
3. View results with:
   - Relevance scores
   - Highlighted search terms
   - Keyword matches
   - Related documents

## Next Time You Visit

Simply:
1. Start the backend server (Step 2)
2. Start the frontend server (Step 3)
3. Login with your username and password
4. All your documents will load automatically!

---

## Troubleshooting

**"Cannot connect to backend"**
- Make sure the backend server is running on port 3000
- Check if you see "DocuMind server running..." in the backend terminal

**"Port already in use"**
- Another app is using port 3000 or 8080
- Change ports in server.js and app.js

**"npm: command not found"**
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

---

## Tips

- **Your data is persistent!** Logout and login anytime - your documents are saved
- **Upload in bulk:** Select multiple files or ZIP archives
- **Each user has their own space:** Create multiple accounts for different projects
- **Keyboard shortcut:** Press Enter in the search box to search
- **File safety:** Use the remove button (✕) to delete unwanted documents

---

## Need Help?

Check the full README.md for:
- Detailed API documentation
- Security best practices
- Advanced customization
- Production deployment guide

Happy documenting! 📚✨
