# CodeSync AI – LeetCode + GitHub Chrome Extension

CodeSync AI is a Manifest V3 Chrome Extension and Node.js/Express backend that unifies your LeetCode problem-solving analytics, GitHub repository activity, AI-powered study recommendations, and automated LeetCode-to-GitHub solution synchronization.

## Architecture

- **`server/`**: Node.js + Express + TypeScript backend
  - Secure GitHub OAuth code exchange (`client_secret` never leaves the server)
  - Encrypted server-side session store (AES-256-GCM; GitHub access tokens are never exposed to extension source or logs)
  - LeetCode public GraphQL integration (solved counts, topic tags, recent accepted submissions, contest rating, daily calendar) with explicit availability reporting
  - GitHub REST API integration (repositories, language breakdown, recent commits, contribution activity, Contents API existence checks & solution commits)
  - AI Recommendation Engine (optional Gemini API integration with deterministic analytical engine fallback)
- **`extension/`**: Chrome Extension Manifest V3 (React 18 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide)
  - **Popup (`popup.html`)**: Quick account status, KPI snapshot, active problem sync card, and 1-click dashboard launch
  - **Full Dashboard (`dashboard.html`)**: Multi-tab dark analytics workspace (Overview, LeetCode Analytics, GitHub & Sync, AI Coach)
  - **Options (`options.html`)**: Backend configuration, LeetCode username, GitHub OAuth / PAT connection, target repository & folder structure mapping
  - **Background Service Worker (`src/background/index.ts`)**: Periodic alarm refresh, OAuth orchestration, submission evaluation, auto-upload notifications
  - **LeetCode Content Scripts (`src/content/leetcodeBridge.ts` + `src/content/leetcode.ts`)**: MAIN-world fetch/Monaco observer + ISOLATED Shadow DOM widget on `https://leetcode.com/problems/*`

## Setup & Running Locally

### 1. Configure & Start the Backend Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

The backend runs on `http://localhost:5000` by default (`GET /health`).

#### GitHub OAuth App Configuration

1. Go to GitHub Developer Settings -> **OAuth Apps** -> **New OAuth App**.
2. Set the **Authorization callback URL** to:
   `http://localhost:5000/auth/github/callback`
3. Copy your **Client ID** and **Client Secret** into `server/.env`:
   ```env
   PORT=5000
   GITHUB_CALLBACK_URL=http://localhost:5000/auth/github/callback
   GITHUB_CLIENT_ID=your_client_id
   GITHUB_CLIENT_SECRET=your_client_secret
   ```
4. Restart the backend server.

> **Note:** If you do not register a GitHub OAuth App immediately, the **Settings** page also provides a Personal Access Token (PAT) fallback that verifies directly with GitHub and stores the token encrypted on the backend.

### 2. Build & Load the Chrome Extension

```bash
cd extension
npm install
npm run build
```

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select `extension/dist/`.
4. Open the CodeSync AI popup or **Settings**, link your public LeetCode username, connect GitHub, and select your target repository.

## Folder Organization for Synced Solutions

Solutions are mapped automatically by DSA topic tag into your configured root folder (default `LeetCode/`):

```text
LeetCode/
  Arrays/
  Strings/
  BinarySearch/
  LinkedList/
  Stack/
  Queue/
  Trees/
  Graphs/
  DynamicProgramming/
  Backtracking/
  ...
```

## Verification Scripts

From the repository root:

```bash
npm run typecheck
npm run build
npm test --prefix server
```
