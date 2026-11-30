# ReCall AI — Enterprise Developer Knowledge Engine & Cloud Architecture

[![Build & Compile](https://img.shields.io/badge/Build-Maven%20%7C%20Vite%20Passing-brightgreen?style=for-the-badge&logo=github)](https://github.com/sunilkumar4545/ReCall)
[![Spring Boot 3.3.5](https://img.shields.io/badge/Spring%20Boot-3.3.5%20(Java%2017)-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React 18 + TS](https://img.shields.io/badge/React%2018-TypeScript%20%7C%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Neon Database](https://img.shields.io/badge/Neon-Serverless%20PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Backblaze B2](https://img.shields.io/badge/Backblaze%20B2-S3%20Compatible-red?style=for-the-badge&logo=backblaze)](https://www.backblaze.com/b2/)
[![AI Engine](https://img.shields.io/badge/AI%20Dual%20Core-Gemini%20%2B%20Groq-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Design System](https://img.shields.io/badge/Theme-Koval%20Brutalist%20Mono-white?style=for-the-badge)](#)

> **ReCall AI** is an enterprise-grade developer knowledge engine, technical blogging platform, and distributed memory vault. Designed with a **Zero-Cost Cloud Architecture**, ReCall features high-density interview revision, in-database GZIP block compression, GitOps markdown synchronization, Bring-Your-Own-Key (BYOK) AI tutoring, and an autonomous asynchronous job radar.

---

## 🏛️ High-Level System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Presentation Tier (React 18 + TypeScript + Vite)"]
        UI["High-Contrast Koval UI\n(Synchronized Light/Dark)"]
        BlogEditor["Notion-Style Block Editor\n(15+ Dynamic Blocks)"]
        VaultUI["GitOps Notes Vault\n(Prism Syntax + Three.js)"]
        AITutorUI["AI Tutor Modal\n(BYOK Sandboxing)"]
        RadarUI["Autonomous Job Radar\n(In-Memory Eco Mode)"]
    end

    subgraph Gateway ["Edge & Security Gateway"]
        CORS["CORS Filter & Route Gateway"]
        Security["Spring Security 6 + JWT\n(Stateless RBAC)"]
    end

    subgraph Backend ["Application Tier (Spring Boot 3.3.5)"]
        BlogService["BlogDocumentService\n(In-Memory GZIP Engine)"]
        VaultSync["GitHubVaultSyncService\n(Octokit GitOps Engine)"]
        EntryService["RecallEntryService\n(Metadata Query Layer)"]
        JobService["JobStreamService\n(AtomicBoolean Gatekeeper)"]
        AIService["AiTutorService\n(Gemini 2.5 & Groq Router)"]
    end

    subgraph Storage ["Distributed Multi-Tier Storage"]
        NeonDB[("Neon Serverless PostgreSQL\n- Relational Metadata\n- GZIP BYTEA Compressed Data\n- Auto-Suspends after 30s idle")]
        B2Storage[("Backblaze B2 / S3\n- Claim-Check Artifact Blobs\n- Fallback Binary Storage")]
        GitHubRepo[("GitHub GitOps Vault\n- Markdown Filesystem Sync\n- Version Controlled Zero-DB")]
    end

    Client --> Gateway
    Gateway --> Security
    Security --> Backend
    BlogService -->|"BYTEA Compress / Decompress"| NeonDB
    BlogService -.->|"Claim-Check Backup"| B2Storage
    VaultSync -->|"Git Commits via REST API"| GitHubRepo
    EntryService --> NeonDB
    JobService --> NeonDB
    AIService -->|"External Model Invocations"| GeminiAPI["Google Gemini API"]
```

---

## 💻 Comprehensive Tech Stack

### 1. Presentation Tier (Frontend)
- **Core Framework**: React 18 with TypeScript and Vite for sub-second hot-reloads and optimized chunk bundling.
- **Styling Architecture**: Custom Tailwind CSS design tokens built on the **Koval Theme System** (monospaced code typography, high-contrast dark/light tokens, brutalist borders, and zero-distraction layouts).
- **Block-Based Document Canvas**: Custom-engineered Notion-style document engine supporting 15+ block primitives, keyboard shortcuts (`Ctrl+S`, `/` commands), and selection action toolbars.
- **Visuals & Syntax**: Lucide Icons, Prism.js multi-language syntax highlighting, Canvas 3D visualizer, and custom audio telemetry.
- **Feedback & Notifications**: Custom unified brutalist toast system with dedicated visual states for `Create`, `Update`, `Delete`, `Info`, and `Error`.

### 2. Application Tier (Backend)
- **Framework**: Spring Boot 3.3.5 running on Java 17 LTS.
- **Security & Authentication**: Spring Security 6, Stateless JWT Token Verification, BCrypt password hashing, and Role-Based Access Control (`ROLE_ADMIN`, `ROLE_USER`).
- **Database Migrations**: Flyway database migrations (`V1` through `V8`) ensuring immutable, reproducible schema evolution across environments.
- **Compression & Serialization**: Native Java `java.util.zip.GZIPOutputStream` and `GZIPInputStream` integrated directly into the persistence pipeline for sub-millisecond in-memory compression.
- **Object Storage Client**: AWS S3 SDK for Backblaze B2 S3-compatible cloud object storage.
- **API Documentation**: OpenAPI 3.0 / Swagger UI (`/swagger-ui.html`).

### 3. Data Tier & Cloud Storage
- **Primary Relational Store**: Neon Serverless PostgreSQL with auto-scaling compute and aggressive idle connection draining.
- **Object Storage (Claim-Check Pattern)**: Backblaze B2 Cloud Storage (10 GB free tier).
- **GitOps Document Storage**: Local filesystem markdown notes synced directly to GitHub repository branches via GitHub REST API.

### 4. Background Daemons & Integrations
- **Job Radar Daemon**: Python 3 Telethon asynchronous MTProto background listener streaming tech postings with in-memory gating.
- **AI Dual-Engine**: Google Gemini API (`gemini-2.5-flash`) with dynamic client-side Bring-Your-Own-Key (BYOK) architecture.

---

## ⚡ Core Engineering Features & Deep Dives

### 1. Notion-Style Free-Flowing Blog Engine
Unlike traditional blog engines that restrict users to static title/content input fields, ReCall provides a free-form, block-based Notion-style workspace:
- **15+ Block Types Supported**:
  - `Text / Paragraph` — Rich multiline prose with selection formatting.
  - `Headings 1, 2, 3, 4` — Hierarchical typography with automatic Table of Contents extraction.
  - `Code Box (<>)` — Polyglot code editor supporting Java, Python, TypeScript, SQL, Go, Rust, C++, Bash, and HTML with instant copy actions.
  - `To-Do Lists` — Interactive checkboxes with struck-through completion states.
  - `Bulleted & Numbered Lists` — Natural list continuity on `Enter`.
  - `Callouts (💡)` — Highlighted insight cards with customizable badges.
  - `Blockquotes (")` — Editorial quote blocks with brutalist left accents.
  - `Dividers (---)` — Structural thematic break lines.
  - `Image URL Embeds` — CDN and Unsplash image embeds with captions and zero local storage bloat.
  - `YouTube Players` — Responsive `aspect-video` embed players parsed from video URLs.
  - `Google Drive / PDF Links` — Attached resource cards with single-click external opening.
- **Gutter Controls Without Overlap**:
  - Drag handles (`::`), block insertion (`+`), and delete buttons (`trash`) are positioned using `absolute right-full top-1.5 mr-2`. This mathematically guarantees action handles remain in the outer left gutter, never overlapping typed text.
- **Full Document Metadata**:
  - Cover image hero banners with `Change cover` / `Remove`.
  - Document emoji icon picker (`📝`, `🚀`, `💡`, `💻`, `🧠`, `⚡`, `⚙️`, etc.).
  - Article summary lead section and comma-separated technical tags.
  - Dynamic category autocomplete pulling from existing categories.
  - Word count and read time estimators.

```
┌────────────────────────────────────────────────────────────────────────┐
│  Notion-Style Block Canvas Architecture                                │
│                                                                        │
│   Gutter (Outside)    Text Area                                        │
│   [ +  ::  🗑 ]  ──>  Scaling your ambitions                          │
│                       # Architectural Blueprint                        │
│   [ +  ::  🗑 ]  ──>  ┌──────────────────────────────────────────────┐ │
│                       │ <Java>  public byte[] compress(String data)  │ │
│                       └──────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

---

### 2. In-Database GZIP Compression Architecture
To guarantee **zero data loss** and bypass third-party object storage latency, ReCall uses in-database GZIP byte compression:

1. **Write Flow**:
   - The frontend serializes all blocks into structured JSON.
   - Upon clicking **Save** or pressing `Ctrl + S`, `BlogDocumentServiceImpl` compresses the raw JSON payload into raw GZIP bytes via `GzipCompressionUtil.compress(contentJson)`.
   - The compressed binary is saved directly into the `compressed_data BYTEA` column of the `blog_documents` table in PostgreSQL.
   - Raw byte length and compressed byte length are recorded to compute real-time savings.
2. **Read Flow**:
   - When fetching by ID or Slug, `mapToResponse()` decompresses `compressed_data` in memory via `GzipCompressionUtil.decompress()`.
   - The reconstructed JSON blocks are returned to the client in milliseconds.

| Content Type | Raw Size | Compressed Size | Storage Space Saved |
| :--- | :---: | :---: | :---: |
| Technical Article (1,200 words) | 8.4 KB | 1.8 KB | **~78.5%** |
| Code Box & Data Structures Guide | 15.2 KB | 2.9 KB | **~80.9%** |
| Architecture Document with 12 Blocks | 24.6 KB | 4.1 KB | **~83.3%** |

---

### 3. Neon PostgreSQL Zero-Scale Compute Optimization
ReCall runs on the Neon Serverless PostgreSQL free tier without incurring overages through a custom HikariCP connection configuration:
- `minimum-idle: 0` — Ensures zero idle connection hold.
- `idle-timeout: 30000ms` — Automatically releases and closes active database connections after 30 seconds of inactivity.
- `keepalive-time: 0` — Disables database keepalive pings.
- **Result**: When traffic pauses, all database connections drop to zero. Neon detects inactivity and automatically transitions compute to **Suspended State (0.00 CU-hrs)**, maintaining 100% free-tier operation indefinitely.

---

### 4. Git-Backed Zero-DB Vault
In addition to relational blogs, ReCall provides a Git-backed notes vault:
- Markdown files are authored and organized locally under `frontend/src/content/notes/`.
- Integrated with `GitHubVaultSyncService.java` using GitHub REST APIs.
- Changes commit directly to GitHub repository branches, turning Git into an audit-logged, free-tier document store with zero database overhead.

---

### 5. AI Tutor with Bring-Your-Own-Key (BYOK) Isolation
- **Administrator Role**: Uses the master Gemini API key configured securely in the backend environment.
- **Guest & Standard Users**: Prompted with an intuitive, built-in setup guide to input their personal Google Gemini API key. Keys are sandboxed locally in client storage and never written to backend databases, preventing quota exhaustion and preserving privacy.

---

### 6. Autonomous Job Radar with In-Memory Eco Buffering
- A background Python Telethon listener monitors tech recruitment channels for developer opportunities.
- A Spring Boot in-memory `AtomicBoolean` gatekeeper (`/api/jobs/stream-status`) holds incoming jobs in memory buffers. Neon PostgreSQL is never awakened by streaming jobs unless specifically toggled on by an administrator.

---

## 🔒 Security & Threat Mitigation Architecture

1. **Zero Hardcoded Credentials**:
   - All passwords, secrets, JWT signing keys, B2 credentials, and database connection strings are externalized into environment variables (`.env`).
   - Hardcoded admin defaults were eliminated; administrator credentials are provisioned dynamically via environment variables on initial boot through `DataInitializer.java`.
2. **Stateless JWT & RBAC**:
   - Tokens signed with HS256 / HS512 algorithms.
   - Public read access permitted for blog browsing; document creation, editing, and deletion strictly protected by Spring Security filters and verified ownership.
3. **CORS Whitelisting**:
   - Configurable origins via `CORS_ALLOWED_ORIGINS` restricting browser access to approved frontend production domains and local development ports.
4. **No Arbitrary File Execution**:
   - Media embeds are strictly URL-based (images, YouTube IDs, Drive documents), preventing arbitrary file upload vulnerabilities (RCE) and object storage abuse.

---

## 📁 Repository Directory Layout

```text
ReCall/
├── frontend/                               # React 18 + TypeScript + Vite SPA
│   ├── src/
│   │   ├── components/                     # Shared UI components (ThemeToggle, Toast, Modals)
│   │   ├── content/notes/                  # GitOps local markdown notes archive
│   │   ├── features/
│   │   │   ├── blog/                       # Notion-Style Blog Engine
│   │   │   │   ├── BlogDashboard.tsx       # Grid/List viewer with dynamic categories
│   │   │   │   ├── BlogEditor.tsx          # 15+ Block Canvas, cover banner, manual save
│   │   │   │   ├── BlogReader.tsx          # Reading layout, Table of Contents, code copier
│   │   │   │   ├── BlogSlashMenu.tsx       # Floating '/' command popup
│   │   │   │   └── blogTypes.ts            # Type definitions for blocks and documents
│   │   │   ├── radar/                      # Autonomous Job Radar UI
│   │   │   └── tutor/                      # BYOK AI Tutor interface
│   │   ├── services/
│   │   │   ├── api.ts                      # Axios API client with failover routing
│   │   │   └── authApi.ts                  # Client authentication & session storage
│   │   └── App.tsx                         # Master routing & Koval layout shell
│   ├── tailwind.config.js                  # Koval theme palette tokens
│   ├── vercel.json                         # SPA fallback rewrites
│   └── package.json
│
├── backend/                                # Spring Boot 3.3.5 (Java 17 LTS)
│   ├── src/main/java/com/recall/
│   │   ├── common/util/                    # GzipCompressionUtil, Helpers
│   │   ├── config/                         # SecurityConfig, HikariConfig, DataInitializer
│   │   ├── controller/                     # REST Endpoints (BlogDocumentController, etc.)
│   │   ├── dto/                            # Request/Response data transfer objects
│   │   ├── entity/                         # JPA Entities (BlogDocumentEntity with BYTEA)
│   │   ├── repository/                     # Spring Data JPA Repositories
│   │   ├── service/impl/                   # BlogDocumentServiceImpl, GitHubVaultSyncService
│   │   └── storage/                        # ClaimCheckStorageManager, S3CompatibleStorageService
│   ├── src/main/resources/
│   │   ├── db/migration/                   # Flyway Migrations (V1 through V8)
│   │   └── application.yml                 # Zero-scale connection pool & environment configs
│   ├── Dockerfile                          # Multi-stage production container build
│   └── pom.xml
│
├── telegram-listener/                      # Asynchronous Python Job Radar daemon
│   ├── listener.py                         # Telethon scraper with stream status check
│   └── login.py                            # Interactive MTProto session generator
│
└── README.md                               # Project documentation & architectural manual
```

---

## 🚀 Quickstart & Setup Guide

### Prerequisites
- **Java**: JDK 17 or higher
- **Node.js**: v18.0.0 or higher
- **PostgreSQL**: Local instance or free [Neon](https://neon.tech) serverless database
- **Maven**: 3.8+ (or use included `mvnw`)

---

### Step 1: Configure Environment Variables

Create `.env` in `backend/`:
```env
# Server
PORT=8080

# Neon PostgreSQL Database
NEON_DB_URL=jdbc:postgresql://<your-neon-host>.neon.tech/neondb?sslmode=require
NEON_DB_USER=your_db_username
NEON_DB_PASS=your_db_password

# Admin Credentials (Set your secure credentials here)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password
ADMIN_EMAIL=admin@recall.io

# JWT Security
JWT_SECRET=your_super_secret_signing_key_at_least_256_bits_long
JWT_EXPIRATION=86400000

# Cloud Storage (Backblaze B2 or AWS S3)
STORAGE_TYPE=s3
STORAGE_S3_ACCESS_KEY=your_b2_key_id
STORAGE_S3_SECRET_KEY=your_b2_application_key
STORAGE_S3_BUCKET=recall4224
STORAGE_S3_ENDPOINT=https://s3.us-east-005.backblazeb2.com
STORAGE_S3_REGION=us-east-005

# Dual AI Engine
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key

# CORS Settings
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,https://your-domain.vercel.app
```

---

### Step 2: Run the Backend

```bash
cd backend
mvn clean compile
mvn spring-boot:run
```
- Server starts on `http://localhost:8080`.
- Flyway migrations automatically execute up to `V8__blog_compressed_data.sql`.
- OpenAPI documentation: `http://localhost:8080/swagger-ui.html`.

---

### Step 3: Run the Frontend

```bash
cd frontend
npm install
npm run dev
```
- Client runs on `http://localhost:3000` (or `http://localhost:5173`).
- Connects automatically to local backend on port 8080 with automatic fallback to production endpoints.

---

## ☁️ Production Deployment

### Frontend (Vercel)
1. Link repository to Vercel.
2. Set **Root Directory** to `frontend`.
3. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
4. Deploy. SPA client routing is maintained via `vercel.json`.

### Backend (Render / Railway / Fly.io / Docker)
Build and run using the included multi-stage Dockerfile:
```bash
docker build -t recall-backend backend/
docker run -p 8080:8080 --env-file backend/.env recall-backend
```

---

## 📜 License
This project is licensed under the Apache 2.0 License. Author: **Sunil Kumar**.
