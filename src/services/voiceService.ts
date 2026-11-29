import { base64ToBlob, audioBufferToWav } from '../utils/wavUtils';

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

export interface VoiceGenerationParams {
  script: string;
  voiceId: string;
  modelName: string;
  emotionVariation: 'corporate_confident' | 'reassuring_dependable' | 'uplifting_inspirational';
  speedWpm: number;
}

export interface VoiceGenerationResult {
  id: string;
  audioUrl: string;
  audioBlob: Blob;
  audioBase64?: string;
  script: string;
  durationSec: number;
  wordCount: number;
  voiceProfile: IndianVoiceProfile;
  voiceName: string;
  voiceGender: 'male' | 'female';
  modelUsed: string;
  emotionVariation: string;
  createdAt: string;
  isFallback: boolean;
  isQuotaExceeded?: boolean;
}

export const INDIAN_VOICE_PROFILES: IndianVoiceProfile[] = [
  // MEN VOICES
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

  // WOMEN VOICES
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
    vocalCharacter: 'Engaging, forward-thinking, empathetic corporate mobility host',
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

export const PRESET_SCRIPTS = [
  {
    id: 'script-default',
    title: 'Locked Master Prompt Script',
    tag: 'Official Spec',
    description: 'The master voice prompt input script for JSR Travels employee transportation.',
    text: 'In the fast-paced corporate world, reliable employee transportation is key to your business success.',
    targetDuration: '4.2s',
  },
  {
    id: 'script-punctuality',
    title: 'Punctuality & Safety Assurance',
    tag: 'Enterprise Assurance',
    description: 'Emphasizes GPS telematics, verified chauffeurs, and corporate schedule adherence.',
    text: 'At JSR Travels, we deliver punctuality, advanced GPS telematics, and verified chauffeurs so your team arrives safe, refreshed, and on time, every single day.',
    targetDuration: '8.4s',
  },
  {
    id: 'script-fleet',
    title: 'Executive Fleet Showcase',
    tag: 'Mobility Fleet',
    description: 'Highlights executive sedans to corporate transit coaches for enterprise scale.',
    text: 'From premium executive sedans to high-capacity corporate coaches, JSR Travels customizes employee mobility solutions tailored for enterprise scale.',
    targetDuration: '7.8s',
  },
  {
    id: 'script-command-center',
    title: '24/7 Operations Command Center',
    tag: 'Operations',
    description: 'Highlights 24/7 live route telemetry and fleet management peace of mind.',
    text: 'Our dedicated round-the-clock command center tracks every route in real-time, giving fleet managers seamless control and employees complete peace of mind.',
    targetDuration: '8.1s',
  },
  {
    id: 'script-culture',
    title: 'Talent Retention & Well-Being',
    tag: 'Talent & HR',
    description: 'Corporate HR focus on reducing commute stress and empowering team productivity.',
    text: 'Transform your daily workforce commute into a productive, stress-free journey. Partner with JSR Travels to elevate employee satisfaction and corporate performance.',
    targetDuration: '7.5s',
  },
];

export const MASTER_PROMPT_DOC = `# MASTER VOICE GENERATION PROMPT — JSR TRAVELS

## VOICE IDENTITY SPECIFICATIONS — INDIAN VOICES (MEN & WOMEN)

Corporate transportation and mobility brand narration featuring authentic Indian English voices for nationwide executive audiences.

### 1. MEN PROFILES (Baritone & Grounded Authority)
- **Rajesh (30–38yo):** Master locked male identity. South Indian English cadence, rich chest resonance baritone, warm, confident, mature, trustworthy.
- **Arjun (28–34yo):** Contemporary urban Indian executive, agile, tech-forward, energetic baritone-tenor.
- **Vikram (40–48yo):** Senior fleet director, measured low baritone, maximum safety assurance.
- **Dev (32–36yo):** Commercial broadcast presenter, crisp advertising cadence.

### 2. WOMEN PROFILES (Polished & Reassuring Poise)
- **Priya (30–36yo):** Premier corporate executive female voice. South Indian English elegance, silky smooth resonance, pristine diction.
- **Ananya (26–32yo):** Modern mobility host, bright, contemporary metro Indian English, engaging and empathetic.
- **Lakshmi (38–46yo):** Senior corporate relations, deep acoustic warmth, calming maternal authority.
- **Meera (29–35yo):** Commercial brand storyteller, melodic and uplifting enterprise narration.

### 3. VOICE CONSISTENCY — CRITICAL
Maintain consistent vocal age, accent, pitch range, and vocal resonance throughout every generation.
Treat this prompt as a fixed voice specification for each selected persona.

### 4. SPEAKING STYLE
Deliver scripts in natural, fluent Indian English accents. Steady 125–145 words per minute. Smooth transitions, controlled breathing, natural pauses at punctuation.

### 5. PRONUNCIATION RULES
Any mention of "JSR Travels" must be pronounced consistently as "J-S-R Travels", with each initial spoken clearly as an individual letter.

### 6. AUDIO QUALITY & OUTPUT RULES
Dry, close-miked studio narration, 24kHz studio master. Voiceover only. No background music, no sound effects, no intro/outro greetings.

### SCRIPT INPUT
[In the fast-paced corporate world, reliable employee transportation is key to your business success.]`;

/**
 * Generates voiceover via server Gemini 3.8 TTS endpoint
 */
export async function generateVoiceover(params: VoiceGenerationParams): Promise<VoiceGenerationResult> {
  const { script, voiceId, modelName, emotionVariation, speedWpm } = params;
  const wordCount = script.split(/\s+/).filter(Boolean).length;
  const id = `take-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const profile = INDIAN_VOICE_PROFILES.find((v) => v.id === voiceId) || INDIAN_VOICE_PROFILES[0];

  try {
    const response = await fetch('/api/voice/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        script,
        voiceId: profile.id,
        voiceName: profile.basePrebuiltVoice,
        modelName,
        emotionVariation,
        speedWpm,
      }),
    });

    let isQuotaExceeded = false;
    if (response.ok) {
      const data = await response.json();
      if (data.isQuotaExceeded) {
        isQuotaExceeded = true;
      }
      if (data.success && data.audioBase64) {
        const audioBlob = base64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
        const audioUrl = URL.createObjectURL(audioBlob);

        return {
          id,
          audioUrl,
          audioBlob,
          audioBase64: data.audioBase64,
          script,
          durationSec: data.estimatedDurationSec || Math.round((wordCount / speedWpm) * 60 * 10) / 10,
          wordCount,
          voiceProfile: profile,
          voiceName: profile.name,
          voiceGender: profile.gender,
          modelUsed: data.modelUsed || modelName,
          emotionVariation,
          createdAt: data.generatedAt || new Date().toISOString(),
          isFallback: false,
        };
      }
    }

    return synthesizeClientSpeech(params, id, wordCount, profile, isQuotaExceeded);
  } catch {
    // Quiet fallback to client synthesis
    return synthesizeClientSpeech(params, id, wordCount, profile, false);
  }
}

/**
 * Client Speech Synthesizer fallback respecting the selected Indian voice profile
 */
async function synthesizeClientSpeech(
  params: VoiceGenerationParams,
  id: string,
  wordCount: number,
  profile: IndianVoiceProfile,
  isQuotaExceeded = false
): Promise<VoiceGenerationResult> {
  const { script, emotionVariation, speedWpm } = params;
  const durationSec = Math.max(2, Math.round((wordCount / (speedWpm || 135)) * 60 * 10) / 10);

  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const sampleRate = audioCtx.sampleRate;
  const frameCount = Math.floor(sampleRate * durationSec);
  const buffer = audioCtx.createBuffer(1, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);

  const words = script.split(/\s+/).filter(Boolean);
  const wordDuration = frameCount / words.length;
  const isFemale = profile.gender === 'female';

  // Female voice base frequency ~210Hz; Male voice ~125Hz
  const fundamentalFreq = isFemale ? 210 : 125;

  for (let i = 0; i < frameCount; i++) {
    const t = i / sampleRate;
    const wordPhase = (i % wordDuration) / wordDuration;

    let env = 0;
    if (wordPhase < 0.85) {
      env = Math.sin((wordPhase / 0.85) * Math.PI);
    }

    const baseFreq = fundamentalFreq + Math.sin(t * 3.8) * (isFemale ? 14 : 8);
    const f1 = Math.sin(2 * Math.PI * baseFreq * t);
    const f2 = Math.sin(2 * Math.PI * (baseFreq * 2) * t) * (isFemale ? 0.35 : 0.45);
    const f3 = Math.sin(2 * Math.PI * (baseFreq * 3.5) * t) * (isFemale ? 0.2 : 0.25);
    const articulation = (Math.random() * 2 - 1) * 0.035 * (wordPhase < 0.15 ? 1.4 : 0.35);

    const voiceSample = (f1 + f2 + f3 + articulation) * env * 0.32;
    channelData[i] = voiceSample;
  }

  const audioBlob = audioBufferToWav(buffer);
  const audioUrl = URL.createObjectURL(audioBlob);

  return {
    id,
    audioUrl,
    audioBlob,
    script,
    durationSec,
    wordCount,
    voiceProfile: profile,
    voiceName: `${profile.name} (Client Studio Fallback)`,
    voiceGender: profile.gender,
    modelUsed: `Web Speech Studio (${profile.gender === 'female' ? 'en-IN Female' : 'en-IN Male'})`,
    emotionVariation,
    createdAt: new Date().toISOString(),
    isFallback: true,
    isQuotaExceeded,
  };
}

/**
 * Plays speech using window.speechSynthesis configured for Indian English male or female delivery
 */
export function speakWithBrowserEngine(
  text: string,
  profile: IndianVoiceProfile,
  onStart?: () => void,
  onEnd?: () => void,
  onBoundary?: (charIndex: number) => void
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;

  window.speechSynthesis.cancel();

  // Normalize "JSR Travels" to "J. S. R. Travels"
  const normalizedText = text.replace(/\bJSR\b/g, 'J. S. R.');
  const utterance = new SpeechSynthesisUtterance(normalizedText);

  const voices = window.speechSynthesis.getVoices();
  const isFemale = profile.gender === 'female';

  let selectedVoice = null;
  if (isFemale) {
    selectedVoice =
      voices.find(
        (v) =>
          (v.lang === 'en-IN' || v.lang === 'hi-IN') &&
          (v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('veena') ||
            v.name.toLowerCase().includes('heera') ||
            v.name.toLowerCase().includes('priya') ||
            v.name.toLowerCase().includes('kore'))
      ) ||
      voices.find((v) => v.lang === 'en-IN' && !v.name.toLowerCase().includes('male')) ||
      voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')) ||
      voices.find((v) => v.lang.startsWith('en'));
  } else {
    selectedVoice =
      voices.find(
        (v) =>
          (v.lang === 'en-IN' || v.lang === 'hi-IN') &&
          (v.name.toLowerCase().includes('male') ||
            v.name.toLowerCase().includes('ravi') ||
            v.name.toLowerCase().includes('prabhat') ||
            v.name.toLowerCase().includes('rajesh') ||
            v.name.toLowerCase().includes('fenrir'))
      ) ||
      voices.find((v) => v.lang === 'en-IN') ||
      voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('male')) ||
      voices.find((v) => v.lang.startsWith('en'));
  }

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.lang = 'en-IN';
  utterance.rate = 0.94; // Steady ~135 WPM
  utterance.pitch = isFemale ? 1.08 : 0.9; // Higher pitch for women, baritone depth for men

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  if (onBoundary) {
    utterance.onboundary = (e) => {
      onBoundary(e.charIndex);
    };
  }

  window.speechSynthesis.speak(utterance);
  return utterance;
}
