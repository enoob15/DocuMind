# DocuMind - Windows Installation Guide

## 📥 Step 1: Download the Application

1. Download the `documind-app` folder to your computer
2. Extract it to a location like:
   - `C:\Users\YourName\Documents\documind-app`
   - Or your Desktop: `C:\Users\YourName\Desktop\documind-app`

## 🔧 Step 2: Install Prerequisites

### Install Node.js (Required)

1. Go to https://nodejs.org/
2. Download the **LTS version** (Long Term Support)
3. Run the installer
4. Click "Next" through all the steps (keep all default options)
5. Wait for installation to complete
6. **Restart your computer** (important!)

**To verify Node.js is installed:**
1. Press `Windows + R`
2. Type `cmd` and press Enter
3. Type `node --version` and press Enter
4. You should see something like `v18.17.0`

### Install Python (Required)

1. Go to https://www.python.org/downloads/
2. Download the latest Python 3 version
3. Run the installer
4. **IMPORTANT:** Check the box "Add Python to PATH" at the bottom!
5. Click "Install Now"
6. Wait for installation to complete
7. **Restart your computer** (important!)

**To verify Python is installed:**
1. Press `Windows + R`
2. Type `cmd` and press Enter
3. Type `python --version` and press Enter
4. You should see something like `Python 3.11.5`

## 🚀 Step 3: Start DocuMind (Easy Method)

### First Time Running:

1. Open the `documind-app` folder
2. **Double-click** `START_DOCUMIND.bat`
3. You'll see two command windows open (backend and frontend)
4. Wait 5 seconds
5. Chrome will open automatically to DocuMind!

**That's it!** The script handles everything:
- Installs dependencies automatically
- Starts both servers
- Opens Chrome to the right page

### What You'll See:

**Window 1 - Backend Server:**
```
DocuMind server running on http://localhost:3000
Ready to accept connections!
```

**Window 2 - Frontend Server:**
```
Serving HTTP on 0.0.0.0 port 8080...
```

**Chrome opens to:**
```
http://localhost:8080
```

You should see the DocuMind login screen!

## 📋 Step 4: Create Your Account

1. Click the "Register" tab
2. Enter:
   - **Username:** (choose any username)
   - **Email:** your@email.com
   - **Password:** (minimum 6 characters)
3. Click "Create Account"
4. You're in! Start uploading documents!

## 🎯 Next Time You Use DocuMind

Just **double-click** `START_DOCUMIND.bat` again!

The script will:
- Start both servers
- Open Chrome
- Load your account with all your documents

## 🛑 How to Stop DocuMind

### Option 1: Close Everything
1. Close Chrome
2. Close both server windows (or press Ctrl+C in each)

### Option 2: Use the Stop Script
Double-click `STOP_DOCUMIND.bat` to automatically stop all servers

## 📁 Other Batch Scripts Included

You can also run servers individually if needed:

### `backend/START_BACKEND.bat`
- Only starts the backend server
- Use if you want more control

### `frontend/START_FRONTEND.bat`
- Only starts the frontend server
- Must run backend first!

### `START_DOCUMIND.bat`
- **Recommended:** Starts everything automatically
- Opens Chrome for you

### `STOP_DOCUMIND.bat`
- Stops all DocuMind servers
- Cleans up processes

## ❓ Troubleshooting

### "Node.js is not installed" error
- Install Node.js from https://nodejs.org/
- **Restart your computer**
- Run START_DOCUMIND.bat again

### "Python is not installed" error
- Install Python from https://www.python.org/downloads/
- **Check "Add Python to PATH" during installation!**
- **Restart your computer**
- Run START_DOCUMIND.bat again

### Port already in use
Another program is using ports 3000 or 8080:
1. Run `STOP_DOCUMIND.bat`
2. Wait 10 seconds
3. Run `START_DOCUMIND.bat` again

### Chrome doesn't open automatically
The servers are running, just open Chrome manually and go to:
```
http://localhost:8080
```

### Can't connect to backend
1. Make sure both server windows are open and running
2. Look for "DocuMind server running on http://localhost:3000" in the backend window
3. If you see errors, check that Node.js is installed correctly

### Dependencies installation fails
1. Open Command Prompt as Administrator (right-click, "Run as administrator")
2. Navigate to the backend folder:
   ```
   cd C:\path\to\documind-app\backend
   ```
3. Run manually:
   ```
   npm install
   ```
4. Look for error messages and resolve them

### Still having issues?
1. Make sure you've restarted your computer after installing Node.js and Python
2. Try running Command Prompt as Administrator
3. Check that you have internet connection (needed to download dependencies first time)

## 🎉 You're All Set!

Now you can:
- Upload documents, images, and data files
- Search across all your files with AI
- Your files are saved and available every time you login
- Share your documents with confidence they're securely stored

## 💡 Tips

- **Don't close the server windows** while using the app
- **Logout properly** before stopping servers
- **Keep the app folder** somewhere permanent (not Desktop if you clean it often)
- **First run takes longer** (installing dependencies)
- **Subsequent runs are fast** (under 10 seconds to start)

---

**Enjoy DocuMind!** 🚀
