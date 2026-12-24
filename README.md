# DevPulse Pro — Frontend (`devpulse-pro-web`)

The React 19 + Vite + Tailwind CSS frontend for **DevPulse Pro**, a full-stack Developer Intelligence & Telemetry Platform.

> **Live Demo:** `[PASTE YOUR VERCEL URL HERE]`  
> **Backend API:** ASP.NET Core (.NET 10) + Entity Framework Core + SQL Server (hosted on MonsterASP.NET)

---

## Features

- **Multi-Provider Authentication (`AuthModal`, `AuthContext`, `api.js`):**
  - Supports **Google OAuth**, **GitHub OAuth**, and **Email/Password** login with JWT `Bearer` token injection and automatic 401 session cleanup.
- **Account Ownership Bio-Handshake (`BioVerificationModal`, `CustomPlatformModal`):**
  - Proves genuine account ownership via a profile-bio token check across **GitHub** and **LeetCode**, plus **CodeChef**, **GeeksforGeeks**, **HackerRank**, and **Codeforces**.
- **GitHub Intelligence & 1-Click Folder Push (`GitHubTab`, `GitHubFolderPush`):**
  - Separates human commits from bot noise (`Dependabot`, `GitHub Actions`), auto-detects tech stack badges from `package.json`, and lets developers push entire local folders directly to GitHub from the browser while auto-ignoring `.env`, `node_modules`, and `bin/obj`.
- **LeetCode Matrix (`LeetCodeTab`):**
  - Displays verified LeetCode problem-solving telemetry.
- **Study Journal (`StudyTab`):**
  - Tracks daily TIL notes, intentional study hours, and timed study sessions.
- **AI Copilot (`AiCopilotTab`):**
  - Synthesizes commits, problem-solving stats, and study logs into ready-to-share daily standups.
- **Candidate Scout (`CandidateScoutTab`):**
  - Audits public developer GitHub profiles and human commit velocity.
- **Production Error Telemetry (`src/utils/logger.js`):**
  - Captures uncaught runtime errors and unhandled promise rejections and forwards them to `/api/logs/client`.

---

## Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS 4 (`@tailwindcss/vite`)
- **Icons:** Lucide React (`lucide-react`)
- **Auth:** `@react-oauth/google`, GitHub OAuth, JWT
- **Linting:** ESLint 10 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Project Structure

```text
devpulse-pro-web/
├── public/
├── src/
│   ├── components/
│   │   ├── LandingPage.jsx
│   │   ├── OverviewTab.jsx
│   │   ├── GitHubTab.jsx
│   │   ├── GitHubFolderPush.jsx
│   │   ├── LeetCodeTab.jsx
│   │   ├── StudyTab.jsx
│   │   ├── AiCopilotTab.jsx
│   │   ├── CandidateScoutTab.jsx
│   │   ├── AuthModal.jsx
│   │   ├── BioVerificationModal.jsx
│   │   ├── CustomPlatformModal.jsx
│   │   └── ProfileModal.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   ├── api.js
│   │   └── logger.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── package.json
└── vite.config.js
```

---

## Local Development Setup

### 1. Prerequisites
- **Node.js** (18+ / LTS recommended)
- Running instance of the **DevPulsePro.Api** backend (configured to proxy `/api` to `https://localhost:7299` in `vite.config.js`)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file from `.env.example`:

```env
# Leave blank in local dev (uses Vite proxy), set to hosted API URL in production
VITE_API_BASE_URL=

VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_GITHUB_CLIENT_ID=your_github_oauth_client_id
```

### 4. Available Scripts
```bash
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Build production bundle into dist/
npm run lint     # Run ESLint across the project
npm run preview  # Preview the production build locally
```

---

## Deployment (Vercel)

1. Push this repository to GitHub (ensure `.env` is in `.gitignore`).
2. Import the repository into **Vercel** with:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add these **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL` — Live backend URL without a trailing slash (e.g., `https://your-api.runasp.net`)
   - `VITE_GOOGLE_CLIENT_ID` — Google OAuth 2.0 Client ID
   - `VITE_GITHUB_CLIENT_ID` — GitHub OAuth App Client ID
4. Ensure your live Vercel origin is added to:
   - Backend `Cors:AllowedOrigins`
   - Google Cloud Console **Authorized JavaScript origins**
   - GitHub OAuth App **Homepage URL** and **Authorization callback URL**
