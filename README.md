# Voiceover Studio

A web-based AI voiceover generator built with React, Express, and the Google Gemini TTS API (`@google/genai`). Type or paste any script, choose from 8 male and female voice profiles, adjust delivery style and speaking pace, preview audio in the browser, and download valid `.wav` files.

## Features

- **8 Voice Profiles (4 Men, 4 Women)** with instant browser audition previews
- **Gemini TTS Synthesis** supporting `gemini-3.8-flash-lite-tts` and `gemini-3.8-flash-tts`
- **Delivery Controls** for style (`Natural & Confident`, `Warm & Conversational`, `Energetic & Expressive`) and pace (`100–175 WPM`)
- **WAV Audio Export** with automatic RIFF/WAVE header packaging for raw PCM output
- **Audio Player & History** with live waveform visualizer, speed controls (`0.85x`, `1.0x`, `1.15x`), and recent takes list
- **Environment Support** for local development, staging (`APP_ENV=staging` badge), and Docker/cloud production

---

## Prerequisites

- **Node.js** 20+ and **npm**
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey) *(optional for UI preview—required to generate and download AI `.wav` audio)*

---

## 1. Local Development Setup

### Step 1: Install dependencies
```powershell
npm install
```

### Step 2: Configure environment variables
Copy the example environment file to `.env`:

```powershell
Copy-Item .env.example .env
```

*(On macOS/Linux: `cp .env.example .env`)*

Open `.env` and set your Gemini API key:

```env
GEMINI_API_KEY="your-gemini-api-key"
NODE_ENV="development"
APP_ENV="local"
PORT=3000
APP_URL="http://localhost:3000"
```

### Step 3: Start the development server
```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 2. Staging Environment Setup

Staging runs the **compiled production build** (`dist/`) while labeling the environment as `staging` (displaying a `STAGING` badge in the app header and exposing `"environment": "staging"` on `/api/health`).

### Local Staging Test

1. Create a `.env.staging` file from the staging template:
   ```powershell
   Copy-Item .env.staging.example .env.staging
   ```
   Set a dedicated staging `GEMINI_API_KEY` inside `.env.staging`.

2. Build the frontend bundle:
   ```powershell
   npm run build
   ```

3. Start the server in staging mode:

   **Windows (PowerShell):**
   ```powershell
   $env:NODE_ENV="production"
   $env:APP_ENV="staging"
   npm start
   ```

   **macOS / Linux:**
   ```bash
   NODE_ENV=production APP_ENV=staging npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) and confirm the **Staging** badge appears next to **Voiceover Studio**.

---

## 3. Production & Docker Deployment

### Deploy with Docker

Build and run the container using the included `Dockerfile`:

```bash
docker build -t voiceover-studio .

# Run as Staging
docker run -p 3000:3000 \
  -e GEMINI_API_KEY="your-staging-key" \
  -e APP_ENV="staging" \
  voiceover-studio

# Run as Production
docker run -p 3000:3000 \
  -e GEMINI_API_KEY="your-production-key" \
  -e APP_ENV="production" \
  voiceover-studio
```

### Deploy to a Node.js Cloud Host (Cloud Run, Render, Railway, Fly.io)

- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `NODE_ENV=production`
  - `APP_ENV=staging` *(or `production`)*
  - `GEMINI_API_KEY=<your-api-key>`
  - `PORT` *(automatically injected by most cloud hosts; defaults to `3000`)*

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Express + Vite dev middleware at `http://localhost:3000` |
| `npm run build` | Compiles the React frontend into `dist/` |
| `npm start` | Starts [`server.ts`](server.ts) (serves `dist/` when `NODE_ENV=production`) |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run preview` | Previews the Vite client build locally |
| `npm run clean` | Removes `dist/` build artifacts |

---

## API Endpoints

- `GET /api/health` — Returns `{ status: "ok", environment }` for load-balancer/container health checks
- `GET /api/voice/status` — Returns active environment, whether `GEMINI_API_KEY` is configured, available voices, and supported models
- `POST /api/voice/generate` — Generates speech via Gemini TTS and returns base64 `audio/wav` (or falls back gracefully when no API key / quota is available)

---

## Project Structure

```text
├── server.ts                    # Express API, Gemini TTS integration, WAV header packaging, static/Vite serving
├── src/
│   ├── App.tsx                  # Main Studio UI (script editor, controls, recent takes)
│   ├── components/
│   │   ├── AudioVisualizer.tsx  # Live canvas frequency bar visualizer
│   │   ├── StudioPlayer.tsx     # Playback controls, speed, mute, and WAV download
│   │   └── VoiceSelector.tsx    # Voice cast picker with gender filter and preview
│   ├── services/
│   │   └── voiceService.ts      # API client, voice catalog, templates, browser speech fallback
│   └── utils/
│       └── wavUtils.ts          # Base64 & WAV audio helpers
├── Dockerfile                   # Container image for staging & production
├── .dockerignore
├── .env.example                 # Local environment template
└── .env.staging.example         # Staging environment template
```
