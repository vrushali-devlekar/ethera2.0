# Ethera 2.0

Ethera is a full-stack cloud deployment platform for GitHub-connected projects. It brings together authentication, project onboarding, encrypted environment variables, real-time deployment logs, instant rollbacks, and AI-assisted log analysis in one workspace.

---

## Quick Start (Local Development)

### 1. Clone the repository

```bash
git clone https://github.com/vrushali-devlekar/ethera2.0.git
cd ethera2.0
```

### 2. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configure environment variables

Copy the example env files and fill in your values:

- **Backend** (`backend/.env`):
  ```env
  NODE_ENV=development
  PORT=4000
  MONGO_URI=your-mongodb-uri
  JWT_SECRET=your-jwt-secret
  SESSION_SECRET=your-session-secret
  ENCRYPTION_KEY=64-char-hex-key

  FRONTEND_URL=http://localhost:5173
  BACKEND_URL=http://localhost:4000
  CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
  SESSION_COOKIE_SAME_SITE=lax
  SESSION_COOKIE_SECURE=false

  # Optional OAuth
  GITHUB_CLIENT_ID=your-github-client-id
  GITHUB_CLIENT_SECRET=your-github-client-secret
  GITHUB_CALLBACK_URL=http://localhost:4000/api/auth/github/callback

  GOOGLE_CLIENT_ID=your-google-client-id
  GOOGLE_CLIENT_SECRET=your-google-client-secret
  GOOGLE_CALLBACK_URL=http://localhost:4000/api/auth/google/callback

  # Optional AI Log Analysis
  GEMINI_API_KEY=
  COHERE_API_KEY=
  MISTRAL_API_KEY=
  ```

- **Frontend** (`frontend/.env`):
  ```env
  VITE_API_URL=http://localhost:4000/api
  VITE_SOCKET_URL=http://localhost:4000
  ```

### 4. Run the app

```bash
# Terminal 1 — Backend (http://localhost:4000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

### Frontend-Only Demo Mode (No Backend Required)

Want to preview the UI immediately without starting MongoDB or the backend?

1. Start only the frontend: `cd frontend && npm run dev`
2. Open `http://localhost:5173/login`
3. Click **Dummy Login (Instant Demo)** (or enter `demo@ethera.dev` / `demo1234`) to open `/dashboard` with preloaded demo projects and metrics.

---

## How the Platform Works

```text
Connect Repo ──▶ Configure Build & Env ──▶ Deploy & Stream Logs ──▶ Monitor & Rollback
```

1. **Authentication**: Sign in with email/password (JWT), Google OAuth, GitHub OAuth, or Instant Demo mode.
2. **Project Setup**: Open **New Project**, select a GitHub repository (or paste a repo URL), confirm the branch, build command, and start command.
3. **Encrypted Env Vars**: Environment variables are encrypted on the backend before saving to MongoDB; raw secret values are never sent back to the browser.
4. **Live Deployments**: Triggering a deployment creates a deployment record, runs asynchronously, and streams real-time build/runtime logs over Socket.IO.
5. **AI Log Analysis**: Uses LangChain (`@langchain/core`) with Gemini, Cohere, or Mistral to summarize build failures and suggest fixes.

---

## Project Structure

```text
ethera2.0/
├── frontend/                 # React 19 + Vite + Tailwind CSS v4 UI
│   ├── src/
│   │   ├── api/              # Axios client & auth/project endpoints
│   │   ├── components/       # Landing sections, layout shell, UI primitives
│   │   ├── context/          # Auth & Sidebar state providers
│   │   └── pages/            # Landing, Auth, Dashboard, Project views
│   └── index.html
├── backend/                  # Express 5 + MongoDB + Socket.IO API
│   ├── src/
│   │   ├── config/           # DB, Passport OAuth, runtime config
│   │   ├── controllers/      # Auth, projects, deployments, env, AI handlers
│   │   ├── middlewares/      # JWT auth, async & error handlers
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # REST API routes
│   │   └── services/         # Deployment runner & LangChain log analysis
│   └── server.js
├── Dockerfile
└── docker-compose.public.yml
```

---

## Production Deployment

### Option A: Single-Service Render Deployment

Ethera's backend serves the built frontend bundle from `backend/dist`:

- **Root Directory**: `backend`
- **Build Command**: `npm run build`
- **Start Command**: `npm start`

Set `NODE_ENV=production`, `BACKEND_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `MONGO_URI`, `JWT_SECRET`, `SESSION_SECRET`, and `ENCRYPTION_KEY` in your Render environment settings.

### Option B: Docker Compose (with Traefik HTTPS)

```bash
cp .env.public.example .env.public
docker compose --env-file .env.public -f docker-compose.public.yml up -d --build
```

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, React Router, Recharts, Socket.IO Client
- **Backend**: Node.js, Express 5, Mongoose, Passport (Local, GitHub, Google), JWT, Helmet, Rate Limiting, Socket.IO
- **AI**: LangChain (`@langchain/core`, Google Gemini, Cohere, Mistral)
