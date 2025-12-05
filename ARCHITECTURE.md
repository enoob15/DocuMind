# DocuMind System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        User                              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   Frontend (HTML/JS)                     │
│  ┌──────────────────────────────────────────────────┐  │
│  │  • Authentication UI                              │  │
│  │  • File Upload Interface                          │  │
│  │  • Search Interface                               │  │
│  │  • Document Library                               │  │
│  │  • Progress Indicators                            │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ HTTPS/REST API
                     │ JWT Authentication
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Backend (Node.js + Express)                 │
│  ┌──────────────────────────────────────────────────┐  │
│  │  API Routes:                                      │  │
│  │  • POST /api/auth/register                       │  │
│  │  • POST /api/auth/login                          │  │
│  │  • GET  /api/auth/verify                         │  │
│  │  • POST /api/documents                           │  │
│  │  • GET  /api/documents                           │  │
│  │  • DELETE /api/documents/:id                     │  │
│  │  • POST /api/documents/search                    │  │
│  └──────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Middleware:                                      │  │
│  │  • JWT Verification                               │  │
│  │  • CORS                                           │  │
│  │  • Body Parser                                    │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                Database (SQLite)                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Tables:                                          │  │
│  │  • users                                          │  │
│  │  • documents                                      │  │
│  │  • document_keywords                              │  │
│  │  • document_embeddings                            │  │
│  │  • file_storage                                   │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Registration/Login Flow

```
User Input → Frontend Validation → API Request
                                        ↓
                              Backend Validation
                                        ↓
                              Password Hashing (bcrypt)
                                        ↓
                              Database Insert/Query
                                        ↓
                              JWT Token Generation
                                        ↓
                              Response with Token
                                        ↓
                              Frontend Stores Token
                                        ↓
                              Redirect to Main App
```

### 2. Document Upload Flow

```
File Selection → File Validation → Type Detection
                                        ↓
                              ZIP Extraction (if needed)
                                        ↓
                              Parallel Processing:
                              ┌─────────────────┐
                              │ Image: OCR      │
                              │ Data: Parse     │
                              │ Doc: Extract    │
                              └────────┬────────┘
                                        ↓
                              Content Analysis
                                        ↓
                              Keyword Extraction
                                        ↓
                              Embedding Generation
                                        ↓
                              API Upload Request
                                        ↓
                              Database Storage:
                              • Document metadata
                              • Keywords
                              • Embeddings
                              • File data
                                        ↓
                              Success Response
                                        ↓
                              UI Update
```

### 3. Search Flow

```
Search Query → Query Processing → Embedding Generation
                                        ↓
                              API Search Request
                                        ↓
                              Database Query:
                              • Text search
                              • Keyword matching
                                        ↓
                              Semantic Similarity:
                              • Cosine similarity
                              • Score calculation
                                        ↓
                              Result Ranking
                                        ↓
                              Response with Results
                                        ↓
                              UI Rendering:
                              • Highlighted terms
                              • Relevance scores
                              • Related docs
```

## Component Interactions

### Frontend Components

```
┌───────────────────────────────────────────────┐
│           index.html (UI Structure)           │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│           app.js (Application Logic)          │
│  ┌─────────────────────────────────────────┐ │
│  │  State Management:                      │ │
│  │  • token (JWT)                          │ │
│  │  • currentUser                          │ │
│  │  • documents[]                          │ │
│  │  • analyzing (boolean)                  │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  Functions:                             │ │
│  │  • Authentication handlers              │ │
│  │  • File processing                      │ │
│  │  • API communication                    │ │
│  │  • Search algorithms                    │ │
│  │  • UI updates                           │ │
│  └─────────────────────────────────────────┘ │
└───────────────┬───────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────┐
│         JSZip (External Library)              │
│         • ZIP file extraction                 │
└───────────────────────────────────────────────┘
```

### Backend Components

```
┌───────────────────────────────────────────────┐
│         server.js (Main Application)          │
│  ┌─────────────────────────────────────────┐ │
│  │  Configuration:                         │ │
│  │  • Express setup                        │ │
│  │  • Middleware                           │ │
│  │  • Database connection                  │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  Route Handlers:                        │ │
│  │  • Auth routes                          │ │
│  │  • Document routes                      │ │
│  │  • Search routes                        │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  Database Operations:                   │ │
│  │  • User CRUD                            │ │
│  │  • Document CRUD                        │ │
│  │  • Search queries                       │ │
│  └─────────────────────────────────────────┘ │
└───────────────────────────────────────────────┘
```

## Database Schema Relationships

```
┌──────────────┐          ┌──────────────────┐
│    users     │          │    documents     │
│──────────────│          │──────────────────│
│ id (PK)      │◄────────│ id (PK)          │
│ username     │    1   ∞│ user_id (FK)     │
│ email        │          │ name             │
│ password_hash│          │ file_type        │
│ created_at   │          │ content          │
└──────────────┘          │ summary          │
                          │ upload_date      │
                          │ file_size        │
                          └────────┬─────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
                    ▼              ▼              ▼
        ┌───────────────┐  ┌──────────────┐  ┌──────────┐
        │document_      │  │document_     │  │file_     │
        │keywords       │  │embeddings    │  │storage   │
        │───────────────│  │──────────────│  │──────────│
        │id (PK)        │  │id (PK)       │  │id (PK)   │
        │document_id(FK)│  │document_id   │  │document_ │
        │keyword        │  │embedding     │  │id (FK)   │
        └───────────────┘  └──────────────┘  │file_data │
                                              │mime_type │
                                              └──────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────┐
│                  Security Layers                     │
├─────────────────────────────────────────────────────┤
│  1. Transport Layer (HTTPS/TLS)                     │
│     └─ Encrypted communication                      │
├─────────────────────────────────────────────────────┤
│  2. Authentication (JWT)                            │
│     └─ Token-based auth with expiration             │
├─────────────────────────────────────────────────────┤
│  3. Authorization (Middleware)                      │
│     └─ User ownership verification                  │
├─────────────────────────────────────────────────────┤
│  4. Password Security (bcrypt)                      │
│     └─ Hashed passwords with salt                   │
├─────────────────────────────────────────────────────┤
│  5. Input Validation                                │
│     └─ Frontend & backend validation                │
├─────────────────────────────────────────────────────┤
│  6. CORS Policy                                     │
│     └─ Restricted origins                           │
└─────────────────────────────────────────────────────┘
```

## File Processing Pipeline

```
┌────────────┐
│ User File  │
└─────┬──────┘
      │
      ▼
┌────────────────┐
│ File Type      │─── Image ────┐
│ Detection      │              │
└────┬───────────┘              │
     │                          ▼
     ├─── Document ───► ┌──────────────┐
     │                  │ OCR          │
     │                  │ Simulation   │
     │                  └──────┬───────┘
     │                         │
     └─── Data ───────┐        │
                      │        │
                      ▼        │
              ┌──────────────┐ │
              │ Parse        │ │
              │ Structure    │ │
              └──────┬───────┘ │
                     │         │
                     └────┬────┘
                          │
                          ▼
                  ┌───────────────┐
                  │ Extract       │
                  │ Content       │
                  └───────┬───────┘
                          │
                          ▼
                  ┌───────────────┐
                  │ Generate      │
                  │ Keywords      │
                  └───────┬───────┘
                          │
                          ▼
                  ┌───────────────┐
                  │ Create        │
                  │ Embeddings    │
                  └───────┬───────┘
                          │
                          ▼
                  ┌───────────────┐
                  │ Store in      │
                  │ Database      │
                  └───────────────┘
```

## API Request/Response Flow

```
Frontend                    Backend                 Database
   │                          │                        │
   │  POST /api/auth/login    │                        │
   ├─────────────────────────►│                        │
   │                          │  Query user            │
   │                          ├───────────────────────►│
   │                          │◄───────────────────────┤
   │                          │  User data             │
   │                          │                        │
   │                          │  Verify password       │
   │                          │  Generate JWT          │
   │◄─────────────────────────┤                        │
   │  { token, user }         │                        │
   │                          │                        │
   │  Store token locally     │                        │
   │                          │                        │
   │  GET /api/documents      │                        │
   │  Authorization: Bearer   │                        │
   ├─────────────────────────►│                        │
   │                          │  Verify JWT            │
   │                          │                        │
   │                          │  Query documents       │
   │                          ├───────────────────────►│
   │                          │◄───────────────────────┤
   │                          │  Documents + metadata  │
   │◄─────────────────────────┤                        │
   │  { documents: [...] }    │                        │
   │                          │                        │
   │  Render UI               │                        │
   │                          │                        │
```

## Technology Stack

```
┌─────────────────────────────────────────────┐
│              Frontend Stack                  │
├─────────────────────────────────────────────┤
│  • HTML5 / CSS3                             │
│  • Vanilla JavaScript (ES6+)               │
│  • JSZip (for ZIP handling)                 │
│  • localStorage (for token persistence)     │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│              Backend Stack                   │
├─────────────────────────────────────────────┤
│  • Node.js (v14+)                           │
│  • Express.js (web framework)               │
│  • SQLite3 (database)                       │
│  • JWT (authentication)                     │
│  • bcrypt (password hashing)                │
│  • CORS (cross-origin)                      │
│  • Multer (file uploads)                    │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│           Production Stack                   │
├─────────────────────────────────────────────┤
│  • PM2 (process manager)                    │
│  • Nginx (reverse proxy)                    │
│  • Let's Encrypt (SSL certificates)         │
│  • UFW (firewall)                           │
└─────────────────────────────────────────────┘
```

## Scalability Considerations

### Current Architecture (Small Scale)
- Single server
- SQLite database
- Files stored in database
- Suitable for: <10,000 documents, <100 concurrent users

### Recommended for Medium Scale
- Multiple backend instances with load balancer
- PostgreSQL database
- Redis for session management
- S3 for file storage
- Suitable for: <1M documents, <10,000 concurrent users

### Recommended for Large Scale
- Microservices architecture
- Distributed database (PostgreSQL with read replicas)
- Elasticsearch for full-text search
- S3 + CloudFront CDN
- Redis cluster for caching
- Message queue (RabbitMQ/Kafka) for async processing
- Kubernetes for container orchestration
- Suitable for: 1M+ documents, 10,000+ concurrent users

---

*This architecture is designed to be simple and understandable while remaining production-ready for small to medium deployments.*
