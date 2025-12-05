// app.js - Frontend JavaScript with Authentication and API Integration
const API_URL = 'http://localhost:3000/api';

let token = localStorage.getItem('token');
let currentUser = null;
let documents = [];
let analyzing = false;

// DOM Elements
const authOverlay = document.getElementById('authOverlay');
const mainApp = document.getElementById('mainApp');
const loadingOverlay = document.getElementById('loadingOverlay');
const authError = document.getElementById('authError');
const authSuccess = document.getElementById('authSuccess');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const usernameBadge = document.getElementById('usernameBadge');
const logoutBtn = document.getElementById('logoutBtn');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const progressContainer = document.getElementById('progressContainer');
const progressFill = document.getElementById('progressFill');
const progressStage = document.getElementById('progressStage');
const progressText = document.getElementById('progressText');
const docCount = document.getElementById('docCount');
const countText = document.getElementById('countText');
const searchSection = document.getElementById('searchSection');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsSection = document.getElementById('resultsSection');
const librarySection = document.getElementById('librarySection');

// Initialize app
async function init() {
  if (token) {
    try {
      showLoading();
      const response = await fetch(`${API_URL}/auth/verify`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        currentUser = data.user;
        await loadUserDocuments();
        showMainApp();
      } else {
        showAuth();
      }
    } catch (error) {
      console.error('Error verifying token:', error);
      showAuth();
    }
  } else {
    showAuth();
  }
}

function showLoading() {
  loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
  loadingOverlay.classList.add('hidden');
}

function showAuth() {
  hideLoading();
  authOverlay.classList.remove('hidden');
  mainApp.classList.add('hidden');
}

function showMainApp() {
  hideLoading();
  authOverlay.classList.add('hidden');
  mainApp.classList.remove('hidden');
  usernameBadge.textContent = currentUser.username;
  updateUI();
}

// Auth Tab Switching
document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const tabName = tab.dataset.tab;
    
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    tab.classList.add('active');
    document.getElementById(`${tabName}Form`).classList.add('active');
    
    hideAuthMessages();
  });
});

function showAuthError(message) {
  authError.textContent = message;
  authError.classList.remove('hidden');
  authSuccess.classList.add('hidden');
}

function showAuthSuccess(message) {
  authSuccess.textContent = message;
  authSuccess.classList.remove('hidden');
  authError.classList.add('hidden');
}

function hideAuthMessages() {
  authError.classList.add('hidden');
  authSuccess.classList.add('hidden');
}

// Login Handler
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAuthMessages();

  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (response.ok) {
      token = data.token;
      localStorage.setItem('token', token);
      currentUser = data.user;
      showAuthSuccess('Login successful! Loading your documents...');
      
      setTimeout(async () => {
        await loadUserDocuments();
        showMainApp();
      }, 1000);
    } else {
      showAuthError(data.error || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    showAuthError('Network error. Please check your connection.');
  }
});

// Register Handler
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAuthMessages();

  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      token = data.token;
      localStorage.setItem('token', token);
      currentUser = data.user;
      showAuthSuccess('Account created! Welcome to DocuMind!');
      
      setTimeout(() => {
        showMainApp();
      }, 1000);
    } else {
      showAuthError(data.error || 'Registration failed');
    }
  } catch (error) {
    console.error('Register error:', error);
    showAuthError('Network error. Please check your connection.');
  }
});

// Logout Handler
logoutBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to logout?')) {
    token = null;
    localStorage.removeItem('token');
    currentUser = null;
    documents = [];
    
    // Reset forms
    loginForm.reset();
    registerForm.reset();
    
    showAuth();
  }
});

// Load User Documents
async function loadUserDocuments() {
  try {
    const response = await fetch(`${API_URL}/documents`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      const data = await response.json();
      documents = data.documents.map(doc => ({
        id: doc.id,
        name: doc.name,
        fileType: doc.file_type,
        content: doc.content,
        summary: doc.summary,
        keywords: doc.keywords || [],
        embedding: doc.embedding || [],
        thumbnail: doc.thumbnail,
        uploadDate: doc.upload_date
      }));
      
      if (documents.length > 0) {
        searchSection.classList.remove('hidden');
        docCount.classList.remove('hidden');
      }
    } else {
      console.error('Failed to load documents');
    }
  } catch (error) {
    console.error('Error loading documents:', error);
  }
}

// File Processing Functions
function getFileType(filename) {
  const ext = filename.split('.').pop().toLowerCase();
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
  if (['csv', 'json', 'xml', 'yaml', 'yml'].includes(ext)) return 'data';
  return 'document';
}

async function processImageFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setTimeout(() => {
        resolve({
          imageData: e.target.result,
          extractedText: `Image content from ${file.name}: Contains charts, graphs, and data visualizations.`,
          detectedObjects: ['chart', 'graph', 'text', 'visualization']
        });
      }, 800);
    };
    reader.readAsDataURL(file);
  });
}

async function processDataFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const ext = file.name.split('.').pop().toLowerCase();
      resolve({
        content,
        summary: `${ext.toUpperCase()} file with structured data`,
        lineCount: content.split('\n').length
      });
    };
    reader.readAsText(file);
  });
}

async function analyzeDocument(file) {
  const fileType = getFileType(file.name);
  let content = '';
  let keywords = [];
  let specificData = null;
  let fileData = null;

  if (fileType === 'image') {
    specificData = await processImageFile(file);
    content = specificData.extractedText;
    keywords = [...specificData.detectedObjects, 'image', 'visual'];
    fileData = specificData.imageData;
  } else if (fileType === 'data') {
    specificData = await processDataFile(file);
    content = specificData.content.substring(0, 500);
    keywords = [file.name.split('.').pop(), 'data', 'structured'];
  } else {
    await new Promise(r => setTimeout(r, 800));
    content = `Content of ${file.name}. Information about technology, business processes, and documentation standards.`;
    keywords = ['technology', 'business', 'processes', 'documentation'];
  }

  const embedding = Array.from({ length: 384 }, () => Math.random());

  return {
    name: file.name,
    fileType,
    content,
    keywords,
    embedding,
    summary: specificData?.summary || `Summary of ${file.name}`,
    fileData,
    mimeType: file.type,
    fileSize: file.size
  };
}

async function extractZipFile(file) {
  try {
    const zip = new JSZip();
    const contents = await zip.loadAsync(file);
    const extractedFiles = [];

    for (const [filename, zipEntry] of Object.entries(contents.files)) {
      if (zipEntry.dir || filename.startsWith('__MACOSX') || filename.startsWith('.')) {
        continue;
      }

      const ext = filename.split('.').pop().toLowerCase();
      if (['pdf', 'doc', 'docx', 'txt', 'md', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'csv', 'json', 'xml', 'yaml', 'yml'].includes(ext)) {
        const blob = await zipEntry.async('blob');
        const extractedFile = new File([blob], filename, { type: blob.type });
        extractedFiles.push(extractedFile);
      }
    }

    return extractedFiles;
  } catch (err) {
    console.error('Error extracting zip:', err);
    return [];
  }
}

// File Upload Handler
fileInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;

  analyzing = true;
  uploadArea.classList.add('disabled');
  progressContainer.classList.remove('hidden');
  docCount.classList.add('hidden');

  try {
    let allFiles = [];

    // Extract ZIP files
    for (let i = 0; i < files.length; i++) {
      if (files[i].name.endsWith('.zip')) {
        progressStage.textContent = `Extracting ${files[i].name}...`;
        const extracted = await extractZipFile(files[i]);
        allFiles.push(...extracted);
      } else {
        allFiles.push(files[i]);
      }
    }

    // Analyze and upload all files
    for (let i = 0; i < allFiles.length; i++) {
      const fileType = getFileType(allFiles[i].name);
      let stageText = 'Analyzing';
      if (fileType === 'image') stageText = 'Processing image';
      if (fileType === 'data') stageText = 'Parsing data';

      progressStage.textContent = `${stageText}: ${allFiles[i].name}...`;
      progressFill.style.width = `${((i + 1) / allFiles.length) * 100}%`;
      progressText.textContent = `${i + 1} of ${allFiles.length} files processed`;

      const analyzed = await analyzeDocument(allFiles[i]);
      
      // Upload to server
      await uploadDocument(analyzed);
    }

    progressStage.textContent = 'Syncing to cloud...';
    await new Promise(r => setTimeout(r, 500));
    
    progressStage.textContent = 'Complete!';
    await new Promise(r => setTimeout(r, 1000));

    // Reload documents from server
    await loadUserDocuments();

    progressContainer.classList.add('hidden');
    docCount.classList.remove('hidden');
    searchSection.classList.remove('hidden');
    
    updateUI();
  } catch (err) {
    alert('Failed to analyze files. Please try again.');
    console.error(err);
  } finally {
    analyzing = false;
    uploadArea.classList.remove('disabled');
    fileInput.value = '';
  }
});

// Upload document to server
async function uploadDocument(doc) {
  try {
    const response = await fetch(`${API_URL}/documents`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(doc)
    });

    if (!response.ok) {
      console.error('Failed to upload document');
    }
  } catch (error) {
    console.error('Error uploading document:', error);
  }
}

// Search Handler
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') performSearch();
});

function cosineSimilarity(a, b) {
  if (!a || !b || a.length === 0 || b.length === 0) return 0;
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magA * magB);
}

async function performSearch() {
  const query = searchInput.value.trim();
  if (!query || documents.length === 0) return;

  searchBtn.disabled = true;
  searchBtn.innerHTML = '<div class="spinner"></div><span>Searching...</span>';

  await new Promise(r => setTimeout(r, 600));

  const queryEmbedding = Array.from({ length: 384 }, () => Math.random());

  const results = documents.map(doc => {
    const semanticScore = cosineSimilarity(queryEmbedding, doc.embedding);
    const keywordMatches = doc.keywords.filter(kw =>
      kw.toLowerCase().includes(query.toLowerCase()) ||
      query.toLowerCase().includes(kw.toLowerCase())
    );
    const contentMatch = doc.content && doc.content.toLowerCase().includes(query.toLowerCase());

    const score = (semanticScore * 0.6) + (keywordMatches.length * 0.2) + (contentMatch ? 0.2 : 0);

    return { ...doc, score, keywordMatches, contentMatch };
  });

  const sortedResults = results
    .filter(r => r.score > 0.3)
    .sort((a, b) => b.score - a.score);

  displaySearchResults(sortedResults, query);

  searchBtn.disabled = false;
  searchBtn.innerHTML = '<span>✨</span><span>AI Search</span>';
}

function highlightText(text, query) {
  if (!query || !text) return text;
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<span class="highlight">$1</span>');
}

function displaySearchResults(results, query) {
  librarySection.classList.add('hidden');
  resultsSection.classList.remove('hidden');

  if (results.length === 0) {
    resultsSection.innerHTML = `
      <div style="text-align: center; padding: 4rem 2rem; color: #94a3b8;">
        <p style="font-size: 1.25rem; margin-bottom: 0.5rem;">No matches found</p>
        <p>Try different search terms or upload more files</p>
      </div>
    `;
    return;
  }

  resultsSection.innerHTML = `
    <h2 style="font-size: 1.5rem; margin-bottom: 1.5rem;">
      Found ${results.length} relevant file${results.length !== 1 ? 's' : ''}
    </h2>
    ${results.map(result => `
      <div class="result-card">
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
          <div>
            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem;">${result.name}</h3>
            <div style="font-size: 0.875rem; color: #94a3b8;">
              <span style="color: #86efac; font-weight: 600;">${Math.round(result.score * 100)}% relevant</span>
              <span style="margin: 0 0.5rem; color: #475569;">•</span>
              <span>${result.fileType}</span>
            </div>
          </div>
          <button class="remove-btn" onclick="removeDocument(${result.id})">✕</button>
        </div>
        ${result.thumbnail ? `
          <div style="margin-bottom: 1rem; border-radius: 8px; overflow: hidden; max-height: 200px; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
            <img src="${result.thumbnail}" style="max-width: 100%; max-height: 200px; object-fit: contain;">
          </div>
        ` : ''}
        <p style="color: #cbd5e1; line-height: 1.6; margin-bottom: 1rem;">
          ${highlightText((result.content || '').substring(0, 200) + '...', query)}
        </p>
        ${result.keywordMatches && result.keywordMatches.length > 0 ? `
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; padding-top: 1rem; border-top: 1px solid rgba(255,255,255,0.1);">
            <span style="font-size: 0.875rem; color: #94a3b8;">Keywords:</span>
            ${result.keywordMatches.map(kw => `
              <span style="padding: 0.25rem 0.75rem; background: rgba(96,165,250,0.2); border: 1px solid rgba(96,165,250,0.3); border-radius: 6px; font-size: 0.875rem; color: #93c5fd;">${kw}</span>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `).join('')}
  `;
}

function updateUI() {
  countText.textContent = `${documents.length} file${documents.length !== 1 ? 's' : ''} in database`;

  if (resultsSection.innerHTML && !resultsSection.classList.contains('hidden')) {
    return;
  }

  librarySection.classList.remove('hidden');
  resultsSection.classList.add('hidden');

  librarySection.innerHTML = `
    <h2 style="font-size: 1.5rem; margin-bottom: 1.5rem;">File Library</h2>
    <div class="document-grid">
      ${documents.map(doc => `
        <div class="doc-card">
          <div class="doc-card-header">
            <span style="font-size: 1.5rem;">${doc.fileType === 'image' ? '🖼️' : doc.fileType === 'data' ? '📊' : '📄'}</span>
            <button class="remove-btn" onclick="removeDocument(${doc.id})">✕</button>
          </div>
          ${doc.thumbnail ? `
            <div style="margin-bottom: 1rem; border-radius: 6px; overflow: hidden; max-height: 120px; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
              <img src="${doc.thumbnail}" style="max-width: 100%; max-height: 120px; object-fit: cover;">
            </div>
          ` : ''}
          <div class="doc-name">${doc.name}</div>
          <div class="doc-summary">${doc.summary || ''}</div>
          <div class="doc-keywords">
            ${(doc.keywords || []).slice(0, 3).map(kw => `
              <span class="doc-keyword">${kw}</span>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

async function removeDocument(id) {
  if (!confirm('Are you sure you want to delete this file?')) return;

  try {
    const response = await fetch(`${API_URL}/documents/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (response.ok) {
      documents = documents.filter(d => d.id !== id);
      updateUI();
      
      if (documents.length === 0) {
        searchSection.classList.add('hidden');
        librarySection.classList.add('hidden');
        resultsSection.classList.add('hidden');
        docCount.classList.add('hidden');
      }
    } else {
      alert('Failed to delete document');
    }
  } catch (error) {
    console.error('Error deleting document:', error);
    alert('Failed to delete document');
  }
}

// Make removeDocument available globally
window.removeDocument = removeDocument;

// Initialize app on load
init();
