import { useState, useEffect } from 'react';
import { Mic2, Play, Download, Trash2, Check } from 'lucide-react';
import { StudioPlayer } from './components/StudioPlayer';
import { VoiceSelector } from './components/VoiceSelector';
import {
  PRESET_SCRIPTS,
  VOICE_PROFILES,
  VoiceProfile,
  EmotionVariation,
  VoiceGenerationResult,
  downloadTakeAudio,
  generateVoiceover,
  getAudioFileExtension,
} from './services/voiceService';

export default function App() {
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('rajesh_male');
  const [scriptText, setScriptText] = useState(PRESET_SCRIPTS[0].text);
  const [modelName, setModelName] = useState('gemini-3.8-flash-lite-tts');
  const [emotionVariation, setEmotionVariation] = useState<EmotionVariation>('natural_confident');
  const [speedWpm, setSpeedWpm] = useState(135);

  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTake, setCurrentTake] = useState<VoiceGenerationResult | null>(null);
  const [takeHistory, setTakeHistory] = useState<VoiceGenerationResult[]>([]);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [appEnvironment, setAppEnvironment] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/voice/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.environment) {
          setAppEnvironment(data.environment);
        }
      })
      .catch(() => {});
  }, []);

  const handleDownloadCurrent = () => {
    if (!currentTake || !downloadTakeAudio(currentTake)) return;
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  const selectedVoice =
    VOICE_PROFILES.find((v) => v.id === selectedVoiceId) || VOICE_PROFILES[0];

  const handleVoiceChange = (voice: VoiceProfile) => {
    setSelectedVoiceId(voice.id);
  };

  const handleGenerate = async () => {
    const text = scriptText.trim();
    if (!text || isGenerating) return;

    setIsGenerating(true);
    try {
      const result = await generateVoiceover({
        script: text,
        voiceId: selectedVoiceId,
        modelName,
        emotionVariation,
        speedWpm,
      });

      setCurrentTake(result);
      setTakeHistory((prev) => [result, ...prev.slice(0, 9)]);
    } catch (err) {
      console.warn('Voice generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const wordCount = scriptText.trim().split(/\s+/).filter(Boolean).length;
  const estimatedSeconds =
    wordCount > 0 ? Math.max(1, Math.round((wordCount / speedWpm) * 60)) : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30">
      {/* Minimal Header */}
      <header className="border-b border-slate-800/80 px-4 py-3.5">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950">
              <Mic2 className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="font-bold tracking-tight text-base text-white">
              Voiceover Studio
            </span>
            {appEnvironment === 'staging' && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Staging
              </span>
            )}
          </div>

          <span className="text-xs text-slate-400">
            {selectedVoice.name} · {selectedVoice.gender === 'female' ? 'Female' : 'Male'}
          </span>
        </div>
      </header>

      {/* Main Centered Studio */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-4 space-y-4">
        {/* Main Generator Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-lg">
          {/* Script Input */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-300">Script</span>
              <div className="flex items-center gap-1.5">
                {PRESET_SCRIPTS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setScriptText(preset.text)}
                    className="px-2 py-0.5 rounded-md bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    {preset.tag}
                  </button>
                ))}
                {scriptText && (
                  <button
                    type="button"
                    onClick={() => setScriptText('')}
                    className="p-1 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                    title="Clear script"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              rows={4}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/80 transition-colors leading-relaxed resize-y"
              placeholder="Type or paste your script here..."
            />

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · ~{estimatedSeconds}s
              </span>
              <button
                type="button"
                onClick={() => setScriptText((prev) => (prev ? `${prev} ... ` : '... '))}
                className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                + Insert pause
              </button>
            </div>
          </div>

          {/* Voice Picker */}
          <div className="pt-2 border-t border-slate-800/80">
            <VoiceSelector
              selectedVoiceId={selectedVoiceId}
              onSelectVoice={handleVoiceChange}
              disabled={isGenerating}
            />
          </div>

          {/* Compact Controls Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-slate-400 block">Style</span>
              <select
                value={emotionVariation}
                onChange={(e) => setEmotionVariation(e.target.value as EmotionVariation)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/80 cursor-pointer"
              >
                <option value="natural_confident">Natural & Confident</option>
                <option value="warm_conversational">Warm & Conversational</option>
                <option value="energetic_expressive">Energetic & Expressive</option>
              </select>
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-400">Pace</span>
                <span className="font-mono text-amber-400">{speedWpm} WPM</span>
              </div>
              <input
                type="range"
                min={100}
                max={175}
                step={5}
                value={speedWpm}
                onChange={(e) => setSpeedWpm(parseInt(e.target.value, 10))}
                className="w-full h-2 mt-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-slate-400 block">Model</span>
              <select
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/80 cursor-pointer"
              >
                <option value="gemini-3.8-flash-lite-tts">Gemini 3.8 Flash Lite TTS</option>
                <option value="gemini-3.8-flash-tts">Gemini 3.8 Flash TTS</option>
              </select>
            </label>
          </div>

          {/* Generate & Download Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !scriptText.trim()}
              className="flex-1 py-3 px-5 rounded-xl font-semibold text-sm bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Mic2 className="w-4 h-4" />
                  Generate Voiceover
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadCurrent}
              disabled={!currentTake?.audioUrl}
              title={
                currentTake?.audioUrl
                  ? 'Download AI-generated audio'
                  : 'Generate a voiceover with Gemini API first to download'
              }
              className={`py-3 px-5 rounded-xl font-semibold text-sm border transition-colors flex items-center justify-center gap-2 shrink-0 ${
                currentTake?.audioUrl
                  ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-950 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {downloadSuccess ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {downloadSuccess
                ? 'Downloaded'
                : currentTake?.audioUrl
                ? `Download ${getAudioFileExtension(currentTake.mimeType).toUpperCase()}`
                : 'Download WAV'}
            </button>
          </div>
        </div>

        {/* Fallback Notice */}
        {currentTake?.isFallback && (
          <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl px-4 py-2.5 text-xs text-amber-200">
            {currentTake.missingApiKey
              ? 'No GEMINI_API_KEY set in .env — using browser speech preview (WAV download requires a Gemini API key).'
              : currentTake.isQuotaExceeded
              ? 'Gemini TTS quota reached — using browser speech preview.'
              : currentTake.fallbackMessage || 'Using browser speech preview.'}
          </div>
        )}

        {/* Audio Player (shown once a take is generated) */}
        {currentTake && (
          <StudioPlayer currentTake={currentTake} isGenerating={isGenerating} />
        )}

        {/* Recent Takes */}
        {takeHistory.length > 1 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <h2 className="text-xs font-medium text-slate-400">Recent Takes</h2>
            <div className="space-y-1.5">
              {takeHistory.map((take) => {
                const isActive = currentTake?.id === take.id;
                return (
                  <div
                    key={take.id}
                    className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                      isActive
                        ? 'bg-amber-500/5 border-amber-500/40'
                        : 'bg-slate-950/60 border-slate-800/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 flex items-center gap-2">
                      <span className="font-medium text-slate-200 shrink-0">{take.voiceName}</span>
                      <span className="text-slate-400 truncate">{take.script}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {take.audioUrl && (
                        <a
                          href={take.audioUrl}
                          download={`voiceover_${take.voiceName.toLowerCase()}_${take.id}.${getAudioFileExtension(take.mimeType)}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                          title="Download audio"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => {
                          setCurrentTake(take);
                          setScriptText(take.script);
                          setSelectedVoiceId(take.voiceProfile.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Load into player"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
