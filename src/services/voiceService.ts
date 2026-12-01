import { base64ToBlob } from '../utils/wavUtils';

export type EmotionVariation =
  | 'natural_confident'
  | 'warm_conversational'
  | 'energetic_expressive';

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

export interface VoiceGenerationParams {
  script: string;
  voiceId: string;
  modelName: string;
  emotionVariation: EmotionVariation;
  speedWpm: number;
}

export interface VoiceGenerationResult {
  id: string;
  audioUrl: string | null;
  audioBlob: Blob | null;
  audioBase64?: string;
  mimeType?: string;
  script: string;
  durationSec: number;
  wordCount: number;
  voiceProfile: VoiceProfile;
  voiceName: string;
  voiceGender: 'male' | 'female';
  modelUsed: string;
  emotionVariation: EmotionVariation;
  speedWpm: number;
  createdAt: string;
  isFallback: boolean;
  isQuotaExceeded?: boolean;
  missingApiKey?: boolean;
  fallbackMessage?: string;
}

export function getAudioFileExtension(mimeType?: string): string {
  const mime = (mimeType || 'audio/wav').toLowerCase();
  if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
  if (mime.includes('ogg')) return 'ogg';
  if (mime.includes('webm')) return 'webm';
  if (mime.includes('aac')) return 'aac';
  if (mime.includes('flac')) return 'flac';
  return 'wav';
}

export function downloadTakeAudio(take: VoiceGenerationResult): boolean {
  if (!take.audioUrl) return false;
  const slug = take.voiceName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const ext = getAudioFileExtension(take.mimeType);
  const a = document.createElement('a');
  a.href = take.audioUrl;
  a.download = `voiceover_${slug}_${take.id}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return true;
}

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

export const PRESET_SCRIPTS = [
  {
    id: 'script-explainer',
    title: 'Product Explainer Intro',
    tag: 'Explainer',
    text: 'Welcome to Voiceover Studio. Turn any script into clear, natural narration in seconds—ready for videos, presentations, and podcasts.',
    targetDuration: '6s',
  },
  {
    id: 'script-youtube',
    title: 'Video & Podcast Narration',
    tag: 'YouTube / Audio',
    text: 'In today’s episode, we’re breaking down three simple habits that save hours every week and keep your creative projects moving smoothly.',
    targetDuration: '8s',
  },
  {
    id: 'script-commercial',
    title: 'Short Promo / Ad Read',
    tag: 'Commercial',
    text: 'Built for speed, clarity, and everyday reliability. Discover a smarter way to get your work done—faster than ever before.',
    targetDuration: '7s',
  },
  {
    id: 'script-elearning',
    title: 'Tutorial & E-Learning Module',
    tag: 'Education',
    text: 'Before we begin the hands-on walkthrough, take a moment to review the core layout on screen. Notice how each control is grouped by workflow.',
    targetDuration: '9s',
  },
];

/**
 * Generates voiceover via server Gemini TTS endpoint, falling back cleanly to browser speech preview when unavailable.
 */
export async function generateVoiceover(params: VoiceGenerationParams): Promise<VoiceGenerationResult> {
  const { script, voiceId, modelName, emotionVariation, speedWpm } = params;
  const wordCount = script.split(/\s+/).filter(Boolean).length;
  const id = `take-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const profile = VOICE_PROFILES.find((v) => v.id === voiceId) || VOICE_PROFILES[0];
  const estimatedDurationSec = Math.max(1.5, Math.round((wordCount / (speedWpm || 135)) * 60 * 10) / 10);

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

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.audioBase64) {
        const mimeType = data.mimeType || 'audio/wav';
        const audioBlob = base64ToBlob(data.audioBase64, mimeType);
        const audioUrl = URL.createObjectURL(audioBlob);

        return {
          id,
          audioUrl,
          audioBlob,
          audioBase64: data.audioBase64,
          mimeType,
          script,
          durationSec: data.estimatedDurationSec || estimatedDurationSec,
          wordCount,
          voiceProfile: profile,
          voiceName: profile.name,
          voiceGender: profile.gender,
          modelUsed: data.modelUsed || modelName,
          emotionVariation,
          speedWpm,
          createdAt: data.generatedAt || new Date().toISOString(),
          isFallback: false,
        };
      }

      return {
        id,
        audioUrl: null,
        audioBlob: null,
        script,
        durationSec: estimatedDurationSec,
        wordCount,
        voiceProfile: profile,
        voiceName: profile.name,
        voiceGender: profile.gender,
        modelUsed: 'Browser Speech Fallback',
        emotionVariation,
        speedWpm,
        createdAt: new Date().toISOString(),
        isFallback: true,
        isQuotaExceeded: Boolean(data.isQuotaExceeded),
        missingApiKey: Boolean(data.missingApiKey),
        fallbackMessage: data.message,
      };
    }
  } catch {
    // Fall through to browser speech fallback
  }

  return {
    id,
    audioUrl: null,
    audioBlob: null,
    script,
    durationSec: estimatedDurationSec,
    wordCount,
    voiceProfile: profile,
    voiceName: profile.name,
    voiceGender: profile.gender,
    modelUsed: 'Browser Speech Fallback',
    emotionVariation,
    speedWpm,
    createdAt: new Date().toISOString(),
    isFallback: true,
    fallbackMessage: 'Server unreachable. Browser speech preview is available.',
  };
}

/**
 * Plays speech using window.speechSynthesis configured for the selected voice profile
 */
export function speakWithBrowserEngine(
  text: string,
  profile: VoiceProfile,
  onStart?: () => void,
  onEnd?: () => void,
  onBoundary?: (charIndex: number) => void,
  speedWpm = 135
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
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
  utterance.rate = Math.max(0.7, Math.min(1.4, (speedWpm || 135) / 140));
  utterance.pitch = isFemale ? 1.08 : 0.9;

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
