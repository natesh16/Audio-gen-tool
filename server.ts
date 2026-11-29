import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3000;

app.use(express.json({ limit: '15mb' }));

export interface IndianVoiceProfile {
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

// Master Indian Voice Catalog - Men & Women
export const INDIAN_VOICE_PROFILES: IndianVoiceProfile[] = [
  // Men
  {
    id: 'rajesh_male',
    name: 'Rajesh',
    gender: 'male',
    ageRange: '30–38 years old',
    accent: 'Natural, neutral Indian English with authentic South Indian pronunciation influence',
    timbre: 'Rich baritone, natural chest resonance, clean and smooth tonal texture',
    pitch: 'Medium to medium-low',
    vocalCharacter: 'Warm, confident, mature, trustworthy, polished corporate narrator',
    basePrebuiltVoice: 'Fenrir',
    badge: 'Master Locked Male Spec',
    description: 'The flagship corporate narrator for JSR Travels. Resonant baritone with reassuring authority.',
  },
  {
    id: 'arjun_male',
    name: 'Arjun',
    gender: 'male',
    ageRange: '28–34 years old',
    accent: 'Urban pan-Indian corporate English (Bangalore/Hyderabad/Mumbai executive)',
    timbre: 'Clear, crisp, energetic baritone-tenor, smooth and approachable',
    pitch: 'Medium',
    vocalCharacter: 'Modern, confident, articulate, tech-forward mobility leader',
    basePrebuiltVoice: 'Puck',
    badge: 'Modern Executive',
    description: 'Fresh and dynamic corporate tone ideal for innovation, app-based mobility, and youth workforce.',
  },
  {
    id: 'vikram_male',
    name: 'Vikram',
    gender: 'male',
    ageRange: '40–48 years old',
    accent: 'Seasoned Indian English with distinguished corporate cadence',
    timbre: 'Deep grounded baritone, heavy chest presence, steady pacing',
    pitch: 'Medium-low to low',
    vocalCharacter: 'Senior director, maximum safety assurance, dependable and steadfast',
    basePrebuiltVoice: 'Charon',
    badge: 'Senior Director',
    description: 'Commanding, highly experienced voice conveying safety, punctuality, and fleet leadership.',
  },
  {
    id: 'dev_male',
    name: 'Dev',
    gender: 'male',
    ageRange: '32–36 years old',
    accent: 'Polished Indian commercial English with television advertising precision',
    timbre: 'Punchy, articulate, resonant broadcast timbre',
    pitch: 'Medium',
    vocalCharacter: 'Crisp commercial voiceover artist, premium automotive delivery',
    basePrebuiltVoice: 'Fenrir',
    badge: 'Commercial Broadcast',
    description: 'Sharp commercial tone tailored for brand films, television commercials, and investor reels.',
  },

  // Women
  {
    id: 'priya_female',
    name: 'Priya',
    gender: 'female',
    ageRange: '30–36 years old',
    accent: 'Natural neutral Indian English with elegant South Indian executive cadence',
    timbre: 'Warm, polished, clear, silky smooth resonance with pristine diction',
    pitch: 'Medium to medium-high with grounded chest warmth',
    vocalCharacter: 'Authoritative yet approachable, composed, trustworthy corporate leader',
    basePrebuiltVoice: 'Kore',
    badge: 'Flagship Corporate Female',
    description: 'The premier female voice for JSR Travels. Perfectly balanced authority and corporate warmth.',
  },
  {
    id: 'ananya_female',
    name: 'Ananya',
    gender: 'female',
    ageRange: '26–32 years old',
    accent: 'Contemporary metro Indian English, fluent and crisp',
    timbre: 'Bright, articulate, modern, vibrant with excellent intelligibility',
    pitch: 'Medium-high',
    vocalCharacter: 'Engaging, forward-thinking, empathetic, corporate mobility host',
    basePrebuiltVoice: 'Zephyr',
    badge: 'Modern Mobility Host',
    description: 'Bright and articulate, ideal for onboarding, digital mobility walkthroughs, and modern campaigns.',
  },
  {
    id: 'lakshmi_female',
    name: 'Lakshmi',
    gender: 'female',
    ageRange: '38–46 years old',
    accent: 'Distinguished South Indian English with refined phrasing and gentle dignity',
    timbre: 'Deep warmth, reassuring maternal authority, calming acoustic depth',
    pitch: 'Medium-low female register',
    vocalCharacter: 'Senior corporate relations head, utmost reliability, reassuring care',
    basePrebuiltVoice: 'Kore',
    badge: 'Senior Relations',
    description: 'Calming and deeply trustworthy voice emphasizing passenger well-being, duty of care, and safety.',
  },
  {
    id: 'meera_female',
    name: 'Meera',
    gender: 'female',
    ageRange: '29–35 years old',
    accent: 'Fluent, neutral pan-Indian English, national broadcast style',
    timbre: 'Clean, captivating, melodic corporate storyteller timbre',
    pitch: 'Medium',
    vocalCharacter: 'Poised commercial storyteller, uplifting, confident, and professional',
    basePrebuiltVoice: 'Zephyr',
    badge: 'Brand Storyteller',
    description: 'Inspiring commercial narration for sustainability initiatives, company milestones, and enterprise pitches.',
  },
];

// Default Locked Script
export const DEFAULT_SCRIPT =
  'In the fast-paced corporate world, reliable employee transportation is key to your business success.';

// Build master prompt according to the Voice Spec
export function buildMasterPrompt(
  scriptText: string,
  profile: IndianVoiceProfile,
  emotionVariation = 'corporate_confident'
) {
  let emotionGuide = 'Confident, authoritative, trustworthy, and composed.';
  if (emotionVariation === 'reassuring_dependable') {
    emotionGuide = 'Reassuring, comfortable, deeply dependable, and calm.';
  } else if (emotionVariation === 'uplifting_inspirational') {
    emotionGuide = 'Subtly uplifting, forward-looking, inspiring confidence, yet strictly professional.';
  }

  const genderLabel = profile.gender === 'male' ? 'Indian male' : 'Indian female';

  return `MASTER VOICE SPECIFICATION — JSR TRAVELS (VOICE PROFILE: ${profile.name.toUpperCase()} - ${genderLabel.toUpperCase()})
You are the locked official corporate voiceover artist for JSR Travels enterprise employee transportation and mobility.
Voice Profile Specifications:
- Name & Persona: ${profile.name}, ${profile.ageRange} ${genderLabel}.
- Accent & Cadence: ${profile.accent}.
- Timbre & Acoustics: ${profile.timbre}.
- Pitch: ${profile.pitch}.
- Vocal Character: ${profile.vocalCharacter}.
- Speaking Rate: Steady 125–145 words per minute with smooth sentence transitions and natural pauses at punctuation.
- Articulation: Precise consonants, clearly pronounced vowels, authentic Indian English pronunciation without exaggerated syllables.
- Brand Pronunciation Rule: Any mention of "JSR Travels" MUST be pronounced clearly as individual letters "J-S-R Travels".
- Emotional Direction: ${emotionGuide} (strictly avoid overacting, shouting, whispering, or exaggerated sales hype).
- Audio Output Rules: Voiceover only. Dry close-miked studio recording. No background music, no sound effects, no intro/outro greetings.

SCRIPT:
${scriptText}`;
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

// Endpoint: Check voice generator status & master spec
app.get('/api/voice/status', (_req: Request, res: Response) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY);
  res.json({
    status: 'ok',
    hasApiKey: hasKey,
    voices: INDIAN_VOICE_PROFILES,
    defaultVoiceId: 'rajesh_male',
    defaultScript: DEFAULT_SCRIPT,
    supportedModels: [
      { id: 'gemini-3.8-flash-lite-tts', label: 'Gemini 3.8 Flash Lite TTS (Ultra-fast, high clarity)' },
      { id: 'gemini-3.8-flash-tts', label: 'Gemini 3.8 Flash TTS (Flagship Voice Studio)' },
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
    emotionVariation = 'corporate_confident',
    speedWpm = 135,
  } = req.body;

  const trimmedScript = typeof script === 'string' ? script.trim() : DEFAULT_SCRIPT;
  if (!trimmedScript) {
    return res.status(400).json({ error: 'Script text cannot be empty' });
  }

  // Locate requested voice profile or fallback to default Rajesh
  const profile =
    INDIAN_VOICE_PROFILES.find((v) => v.id === voiceId) || INDIAN_VOICE_PROFILES[0];

  const words = trimmedScript.split(/\s+/).filter(Boolean).length;
  const estimatedDurationSec = Math.max(1.5, Math.round((words / (speedWpm || 135)) * 60 * 10) / 10);

  // Check audio cache
  const cacheKey = `${profile.id}_${modelName}_${speedWpm}_${trimmedScript}`;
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
      message: 'No GEMINI_API_KEY detected on server. Fallback to client high-fidelity speech engine enabled.',
      profile,
    });
  }

  const masterStyleInstruction = buildMasterPrompt(trimmedScript, profile, emotionVariation);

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
                style: masterStyleInstruction,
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

    const base64Audio = audioPart?.inlineData?.data;
    const mimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

    if (!base64Audio) {
      return res.status(200).json({
        success: false,
        requiresClientFallback: true,
        message: 'Model completed without audio payload. Client speech synthesis will be used.',
        profile,
      });
    }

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
        ? 'Gemini TTS daily free-tier quota reached. Switched to Studio Speech Synthesizer.'
        : 'Gemini request switched to Studio Speech Synthesizer.',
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
    console.log(`JSR Travels Voiceover Studio server running on http://0.0.0.0:${port}`);
  });
}

startServer();
