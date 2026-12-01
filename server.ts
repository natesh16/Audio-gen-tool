import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

if (process.env.APP_ENV) {
  dotenv.config({ path: `.env.${process.env.APP_ENV}` });
}
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT) || 3000;
const appEnv =
  process.env.APP_ENV || (process.env.NODE_ENV === 'production' ? 'production' : 'development');

app.use(express.json({ limit: '15mb' }));

export interface VoiceProfile {
  id: string;
  name: string;
  gender: 'male' | 'female';
  ageRange: string;
  accent: string;
  timbre: string;
  pitch: string;
  vocalCharacter: string;
  basePrebuiltVoice: 'Fenrir' | 'Charon' | 'Puck' | 'Kore' | 'Zephyr';
  badge: string;
  description: string;
}

// Voice Catalog - Men & Women
export const VOICE_PROFILES: VoiceProfile[] = [
  // Men
  {
    id: 'rajesh_male',
    name: 'Rajesh',
    gender: 'male',
    ageRange: '30–38 years old',
    accent: 'Natural, neutral Indian English with warm South Indian cadence',
    timbre: 'Rich baritone, natural chest resonance, clean and smooth tonal texture',
    pitch: 'Medium to medium-low',
    vocalCharacter: 'Warm, confident, mature, trustworthy, polished narrator',
    basePrebuiltVoice: 'Fenrir',
    badge: 'Flagship Narrator',
    description: 'Resonant baritone with reassuring authority, ideal for documentaries, explainers, and brand narration.',
  },
  {
    id: 'arjun_male',
    name: 'Arjun',
    gender: 'male',
    ageRange: '28–34 years old',
    accent: 'Urban pan-Indian English, crisp and articulate',
    timbre: 'Clear, crisp, energetic baritone-tenor, smooth and approachable',
    pitch: 'Medium',
    vocalCharacter: 'Modern, confident, articulate, upbeat presenter',
    basePrebuiltVoice: 'Puck',
    badge: 'Modern Presenter',
    description: 'Fresh and dynamic tone ideal for product demos, YouTube videos, and tech walkthroughs.',
  },
  {
    id: 'vikram_male',
    name: 'Vikram',
    gender: 'male',
    ageRange: '40–48 years old',
    accent: 'Seasoned Indian English with distinguished cadence',
    timbre: 'Deep grounded baritone, heavy chest presence, steady pacing',
    pitch: 'Medium-low to low',
    vocalCharacter: 'Senior narrator, dependable, calm, and authoritative',
    basePrebuiltVoice: 'Charon',
    badge: 'Deep Baritone',
    description: 'Commanding, experienced voice well suited for audiobooks, training, and serious narration.',
  },
  {
    id: 'dev_male',
    name: 'Dev',
    gender: 'male',
    ageRange: '32–36 years old',
    accent: 'Polished neutral Indian English with broadcast precision',
    timbre: 'Punchy, articulate, resonant broadcast timbre',
    pitch: 'Medium',
    vocalCharacter: 'Crisp commercial voiceover artist, engaging delivery',
    basePrebuiltVoice: 'Fenrir',
    badge: 'Commercial Broadcast',
    description: 'Sharp commercial tone tailored for ads, promos, trailers, and launch reels.',
  },

  // Women
  {
    id: 'priya_female',
    name: 'Priya',
    gender: 'female',
    ageRange: '30–36 years old',
    accent: 'Natural neutral Indian English with elegant cadence',
    timbre: 'Warm, polished, clear, smooth resonance with crisp diction',
    pitch: 'Medium to medium-high with grounded warmth',
    vocalCharacter: 'Authoritative yet approachable, composed, trustworthy narrator',
    basePrebuiltVoice: 'Kore',
    badge: 'Flagship Female',
    description: 'Balanced warmth and clarity for explainers, e-learning, and professional narration.',
  },
  {
    id: 'ananya_female',
    name: 'Ananya',
    gender: 'female',
    ageRange: '26–32 years old',
    accent: 'Contemporary metro Indian English, fluent and crisp',
    timbre: 'Bright, articulate, modern, vibrant with excellent intelligibility',
    pitch: 'Medium-high',
    vocalCharacter: 'Engaging, friendly, empathetic presenter',
    basePrebuiltVoice: 'Zephyr',
    badge: 'Modern Host',
    description: 'Bright and articulate, great for onboarding, tutorials, podcasts, and social videos.',
  },
  {
    id: 'lakshmi_female',
    name: 'Lakshmi',
    gender: 'female',
    ageRange: '38–46 years old',
    accent: 'Refined Indian English with gentle dignity and clear phrasing',
    timbre: 'Deep warmth, reassuring authority, calming acoustic depth',
    pitch: 'Medium-low female register',
    vocalCharacter: 'Warm, calming, dependable, and reassuring narrator',
    basePrebuiltVoice: 'Kore',
    badge: 'Warm & Calm',
    description: 'Calming and trustworthy voice ideal for guided content, wellness, and educational narration.',
  },
  {
    id: 'meera_female',
    name: 'Meera',
    gender: 'female',
    ageRange: '29–35 years old',
    accent: 'Fluent, neutral pan-Indian English, broadcast style',
    timbre: 'Clean, captivating, melodic storyteller timbre',
    pitch: 'Medium',
    vocalCharacter: 'Poised storyteller, uplifting, confident, and expressive',
    basePrebuiltVoice: 'Zephyr',
    badge: 'Storyteller',
    description: 'Inspiring narration for brand stories, commercials, documentaries, and announcements.',
  },
];

// Default sample script
export const DEFAULT_SCRIPT =
  'Welcome to Voiceover Studio. Type or paste any script here to generate natural, studio-quality narration.';

// Build voice direction prompt
export function buildVoicePrompt(
  scriptText: string,
  profile: VoiceProfile,
  emotionVariation = 'natural_confident',
  speedWpm = 135
) {
  let emotionGuide = 'Natural, confident, clear, and engaging.';
  if (emotionVariation === 'warm_conversational' || emotionVariation === 'reassuring_dependable') {
    emotionGuide = 'Warm, calm, conversational, and reassuring.';
  } else if (emotionVariation === 'energetic_expressive' || emotionVariation === 'uplifting_inspirational') {
    emotionGuide = 'Upbeat, expressive, energetic, and inspiring while remaining clear and natural.';
  }

  const clampedWpm = Math.max(100, Math.min(180, speedWpm || 135));
  const genderLabel = profile.gender === 'male' ? 'Indian male' : 'Indian female';

  return `VOICEOVER DIRECTION (VOICE PROFILE: ${profile.name.toUpperCase()} - ${genderLabel.toUpperCase()})
Voice Profile:
- Persona: ${profile.name}, ${profile.ageRange} ${genderLabel}.
- Accent & Cadence: ${profile.accent}.
- Timbre: ${profile.timbre}.
- Pitch: ${profile.pitch}.
- Vocal Character: ${profile.vocalCharacter}.
- Speaking Rate: Steady ~${clampedWpm} words per minute with smooth sentence transitions and natural pauses at punctuation.
- Articulation: Precise consonants, clearly pronounced vowels, natural delivery.
- Delivery Style: ${emotionGuide}
- Audio Output Rules: Voiceover only. Dry close-miked studio recording. No background music, no sound effects, no extra intro/outro remarks.

SCRIPT:
${scriptText}`;
}

// Wrap raw 16-bit PCM audio from Gemini TTS in a standard 44-byte RIFF/WAVE header
function ensureWavContainer(base64Audio: string, rawMimeType: string): { audioBase64: string; mimeType: string } {
  const audioBuffer = Buffer.from(base64Audio, 'base64');
  const hasRiffHeader =
    audioBuffer.length >= 12 &&
    audioBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    audioBuffer.subarray(8, 12).toString('ascii') === 'WAVE';

  const normalizedMime = rawMimeType.toLowerCase();
  const isRawPcm =
    normalizedMime.includes('l16') ||
    normalizedMime.includes('pcm') ||
    normalizedMime.includes('raw');

  if (hasRiffHeader) {
    return { audioBase64: base64Audio, mimeType: 'audio/wav' };
  }

  if (!isRawPcm && !normalizedMime.includes('wav')) {
    return { audioBase64: base64Audio, mimeType: rawMimeType };
  }

  const rateMatch = rawMimeType.match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataLength = audioBuffer.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataLength, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataLength, 40);

  const wavBuffer = Buffer.concat([header, audioBuffer]);
  return {
    audioBase64: wavBuffer.toString('base64'),
    mimeType: 'audio/wav',
  };
}

// Gemini Client initialization helper
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Endpoint: Health check for staging/production hosts
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', environment: appEnv });
});

// Endpoint: Check voice generator status & voices
app.get('/api/voice/status', (_req: Request, res: Response) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'ok',
    environment: appEnv,
    hasApiKey: hasKey,
    voices: VOICE_PROFILES,
    defaultVoiceId: 'rajesh_male',
    defaultScript: DEFAULT_SCRIPT,
    supportedModels: [
      { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash Lite TTS (Fast & Clear)' },
      { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS (Studio Quality)' },
    ],
  });
});

// In-memory audio cache to prevent consuming API quota on repeated generations
const audioCache = new Map<string, {
  audioBase64: string;
  mimeType: string;
  estimatedDurationSec: number;
  wordCount: number;
}>();

// Endpoint: Generate Voiceover
app.post('/api/voice/generate', async (req: Request, res: Response) => {
  const {
    script = DEFAULT_SCRIPT,
    voiceId = 'rajesh_male',
    modelName = 'gemini-3.8-flash-lite-tts',
    emotionVariation = 'natural_confident',
    speedWpm = 135,
  } = req.body;

  const trimmedScript = typeof script === 'string' ? script.trim() : DEFAULT_SCRIPT;
  if (!trimmedScript) {
    return res.status(400).json({ error: 'Script text cannot be empty' });
  }

  // Locate requested voice profile or fallback to default Rajesh
  const profile =
    VOICE_PROFILES.find((v) => v.id === voiceId) || VOICE_PROFILES[0];

  const words = trimmedScript.split(/\s+/).filter(Boolean).length;
  const estimatedDurationSec = Math.max(1.5, Math.round((words / (speedWpm || 135)) * 60 * 10) / 10);

  // Check audio cache
  const cacheKey = `${profile.id}_${modelName}_${emotionVariation}_${speedWpm}_${trimmedScript}`;
  if (audioCache.has(cacheKey)) {
    const cached = audioCache.get(cacheKey)!;
    return res.json({
      success: true,
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      script: trimmedScript,
      wordCount: cached.wordCount,
      estimatedDurationSec: cached.estimatedDurationSec,
      voiceProfile: profile,
      voiceName: profile.name,
      voiceGender: profile.gender,
      modelUsed: `${modelName} (Cached)`,
      emotionVariation,
      generatedAt: new Date().toISOString(),
      isCached: true,
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(200).json({
      success: false,
      requiresClientFallback: true,
      missingApiKey: true,
      message: 'No GEMINI_API_KEY detected on server. Using browser speech fallback.',
      profile,
    });
  }

  const voiceDirection = buildVoicePrompt(trimmedScript, profile, emotionVariation, speedWpm);

  // Helper to attempt generation with a specific model
  async function attemptGenerate(modelToUse: string) {
    return await ai!.models.generateContent({
      model: modelToUse,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: trimmedScript,
              speechMetadata: {
                style: voiceDirection,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: profile.basePrebuiltVoice },
          },
        },
      },
    });
  }

  try {
    let response: any = null;
    let modelUsed = modelName || 'gemini-3.8-flash-lite-tts';

    try {
      response = await attemptGenerate(modelUsed);
    } catch (firstErr: any) {
      const isQuotaError =
        firstErr?.status === 'RESOURCE_EXHAUSTED' ||
        firstErr?.message?.includes('429') ||
        firstErr?.message?.includes('quota') ||
        firstErr?.message?.includes('RESOURCE_EXHAUSTED');

      // If flash-tts hit quota limit (10 req/day on free tier), try flash-lite-tts
      if (modelUsed === 'gemini-3.8-flash-tts' && isQuotaError) {
        console.warn('Gemini 3.8 Flash TTS daily quota reached, falling back to Flash Lite TTS...');
        modelUsed = 'gemini-3.8-flash-lite-tts';
        response = await attemptGenerate(modelUsed);
      } else {
        throw firstErr;
      }
    }

    const candidate = response?.candidates?.[0];
    const audioPart = candidate?.content?.parts?.find(
      (p: { inlineData?: { data?: string; mimeType?: string } }) => Boolean(p.inlineData?.data)
    );

    const rawBase64Audio = audioPart?.inlineData?.data;
    const rawMimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

    if (!rawBase64Audio) {
      return res.status(200).json({
        success: false,
        requiresClientFallback: true,
        message: 'Model completed without audio payload. Client speech synthesis will be used.',
        profile,
      });
    }

    const { audioBase64: base64Audio, mimeType } = ensureWavContainer(rawBase64Audio, rawMimeType);

    // Cache generated audio
    audioCache.set(cacheKey, {
      audioBase64: base64Audio,
      mimeType,
      estimatedDurationSec,
      wordCount: words,
    });

    return res.json({
      success: true,
      audioBase64: base64Audio,
      mimeType,
      script: trimmedScript,
      wordCount: words,
      estimatedDurationSec,
      voiceProfile: profile,
      voiceName: profile.name,
      voiceGender: profile.gender,
      modelUsed,
      emotionVariation,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    const isQuota =
      error?.status === 'RESOURCE_EXHAUSTED' ||
      error?.message?.includes('429') ||
      error?.message?.includes('quota') ||
      error?.message?.includes('RESOURCE_EXHAUSTED');

    if (isQuota) {
      console.warn('Gemini TTS daily quota reached (Free Tier limit). Activating client studio synthesizer.');
    } else {
      console.warn('Gemini voice generation info:', error?.message || 'Fallback to client synthesizer');
    }

    return res.status(200).json({
      success: false,
      requiresClientFallback: true,
      isQuotaExceeded: isQuota,
      message: isQuota
        ? 'Gemini TTS quota reached. Switched to browser speech preview.'
        : error?.message
        ? `Gemini TTS error: ${error.message}`
        : 'Gemini TTS unavailable. Switched to browser speech preview.',
      profile,
    });
  }
});

// Vite middleware / Static serving
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Voiceover Studio (${appEnv}) server running on http://0.0.0.0:${port}`);
  });
}

startServer();
