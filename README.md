# Voiceover Studio

A production-ready AI voiceover generator built with React, Express, and the Google Gemini TTS API (`@google/genai`). Enter any script, select from 8 male and female voice profiles, customize delivery style and speaking pace, preview playback, and download `.wav` audio files.

## Features

- **8 Voice Profiles (4 Men, 4 Women)** with instant browser previews
- **Gemini TTS Synthesis** supporting `gemini-3.8-flash-lite-tts` and `gemini-3.8-flash-tts`
- **Delivery Controls** for style (`Natural & Confident`, `Warm & Conversational`, `Energetic & Expressive`) and pace (`100–175 WPM`)
- **WAV Audio Export** with automatic RIFF/WAVE header packaging for raw PCM output
- **Audio Player & History** with waveform visualizer, playback speed (`0.85x`, `1.0x`, `1.15x`), and recent takes

---

## Prerequisites

- **Node.js** 20+ and **npm**
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

---

## Production Setup & Run

### 1. Install dependencies
```bash
npm ci
```

### 2. Configure environment variables
Copy [`.env.example`](.env.example) to `.env` (or configure environment variables in your hosting platform):

```powershell
Copy-Item .env.example .env
```

Set your API key in `.env`:

```env
GEMINI_API_KEY="your-gemini-api-key"
PORT=3000
```

### 3. Build and start the server
```bash
npm run build
npm start
```

The server builds static assets into `dist/` and serves the application at `http://localhost:3000` (or the port specified by `PORT`).

---

## Docker Deployment

Build and run the production container using [`Dockerfile`](Dockerfile):

```bash
docker build -t voiceover-studio .
docker run -p 3000:3000 -e GEMINI_API_KEY="your-gemini-api-key" voiceover-studio
```

---

## Cloud Hosting (Cloud Run, Render, Railway, Fly.io)

- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `GEMINI_API_KEY` — Your Google Gemini API key
  - `PORT` — Automatically provided by most platforms (defaults to `3000`)

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run build` | Compiles the React frontend into `dist/` |
| `npm start` | Starts [`server.ts`](server.ts) serving the production `dist/` build and API |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes the `dist/` build directory |

---

## API Endpoints

- `GET /api/health` — Returns `{ "status": "ok" }`
- `GET /api/voice/status` — Returns API key readiness, voice catalog, and supported models
- `POST /api/voice/generate` — Generates speech via Gemini TTS and returns base64 `audio/wav`

---

## Project Structure

```text
├── server.ts                    # Express API, Gemini TTS integration, WAV header packaging, static serving
├── src/
│   ├── App.tsx                  # Main Voiceover Studio UI
│   ├── components/
│   │   ├── AudioVisualizer.tsx  # Audio frequency bar visualizer
│   │   ├── StudioPlayer.tsx     # Playback controls and WAV download
│   │   └── VoiceSelector.tsx    # Voice cast selector and preview
│   ├── services/
│   │   └── voiceService.ts      # API client, voice catalog, templates, browser fallback
│   └── utils/
│       └── wavUtils.ts          # Base64 & WAV helpers
├── Dockerfile                   # Production container configuration
├── .dockerignore
└── .env.example                 # Environment variable template
```
