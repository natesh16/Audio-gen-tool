import { useState, useEffect } from 'react';
import {
  Mic2,
  Lock,
  Sparkles,
  Sliders,
  History,
  FileCheck,
  Play,
  RotateCcw,
  Volume2,
  ChevronRight,
  Info,
  Car,
  Shield,
  Layers,
  Wand2,
  Users,
} from 'lucide-react';
import { StudioPlayer } from './components/StudioPlayer';
import { VoiceSpecModal } from './components/VoiceSpecModal';
import { VoiceSelector } from './components/VoiceSelector';
import {
  PRESET_SCRIPTS,
  INDIAN_VOICE_PROFILES,
  IndianVoiceProfile,
  VoiceGenerationResult,
  generateVoiceover,
} from './services/voiceService';

export default function App() {
  // Voice & script state
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('rajesh_male');
  const [scriptText, setScriptText] = useState(PRESET_SCRIPTS[0].text);
  const [selectedPresetId, setSelectedPresetId] = useState(PRESET_SCRIPTS[0].id);
  const [modelName, setModelName] = useState('gemini-3.8-flash-lite-tts');
  const [emotionVariation, setEmotionVariation] = useState<
    'corporate_confident' | 'reassuring_dependable' | 'uplifting_inspirational'
  >('corporate_confident');
  const [speedWpm, setSpeedWpm] = useState(135);

  // Studio execution state
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTake, setCurrentTake] = useState<VoiceGenerationResult | null>(null);
  const [takeHistory, setTakeHistory] = useState<VoiceGenerationResult[]>([]);
  const [isSpecModalOpen, setIsSpecModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'library' | 'history'>('editor');

  const selectedVoice =
    INDIAN_VOICE_PROFILES.find((v) => v.id === selectedVoiceId) || INDIAN_VOICE_PROFILES[0];

  // Load initial take on mount
  useEffect(() => {
    handleGenerate(PRESET_SCRIPTS[0].text, selectedVoiceId);
  }, []);

  const handlePresetSelect = (preset: typeof PRESET_SCRIPTS[0]) => {
    setSelectedPresetId(preset.id);
    setScriptText(preset.text);
  };

  const handleVoiceChange = (voice: IndianVoiceProfile) => {
    setSelectedVoiceId(voice.id);
    if (currentTake) {
      setCurrentTake((prev) =>
        prev
          ? {
              ...prev,
              voiceProfile: voice,
              voiceName: voice.name,
              voiceGender: voice.gender,
            }
          : null
      );
    }
  };

  const handleGenerate = async (textToUse?: string, voiceIdToUse?: string) => {
    const text = (textToUse || scriptText).trim();
    const vId = voiceIdToUse || selectedVoiceId;
    if (!text || isGenerating) return;

    setIsGenerating(true);
    try {
      const result = await generateVoiceover({
        script: text,
        voiceId: vId,
        modelName,
        emotionVariation,
        speedWpm,
      });

      setCurrentTake(result);
      setTakeHistory((prev) => [result, ...prev.slice(0, 19)]);
    } catch (err) {
      console.warn('Voice generation fallback active:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const insertPause = () => {
    setScriptText((prev) => prev + ' ... ');
  };

  const restoreLockedPrompt = () => {
    handlePresetSelect(PRESET_SCRIPTS[0]);
  };

  const wordCount = scriptText.trim().split(/\s+/).filter(Boolean).length;
  const estimatedSeconds = Math.max(1.2, Math.round((wordCount / speedWpm) * 60 * 10) / 10);
  const containsBrand = /JSR\s+Travels|JSR/i.test(scriptText);
  const isFemale = selectedVoice.gender === 'female';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Navigation & Status Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-md px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-amber-500/20">
              <Car className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-white font-mono">
                  JSR TRAVELS
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium border border-slate-700">
                  Enterprise Mobility
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Corporate Voiceover Studio • Authentic Indian Voices (Men & Women)
              </p>
            </div>
          </div>

          {/* Voice Cast Badge & Spec Trigger */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>ACTIVE: {selectedVoice.name.toUpperCase()} ({selectedVoice.gender === 'female' ? 'FEMALE' : 'MALE'})</span>
            </div>

            <button
              onClick={() => setIsSpecModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Voice Specifications</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 space-y-6">
        {/* Banner: Active Indian Tone Voice Profile */}
        <section
          className={`border rounded-2xl p-4 md:p-5 shadow-lg relative overflow-hidden transition-colors ${
            isFemale
              ? 'bg-gradient-to-r from-slate-900 via-pink-950/20 to-slate-950 border-pink-900/40'
              : 'bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-950 border-amber-900/40'
          }`}
        >
          <div
            className={`absolute -right-10 -bottom-10 w-44 h-44 rounded-full blur-2xl pointer-events-none ${
              isFemale ? 'bg-pink-500/10' : 'bg-amber-500/10'
            }`}
          />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div
                className={`flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider ${
                  isFemale ? 'text-pink-400' : 'text-amber-400'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Active Voice Persona: {selectedVoice.name} ({isFemale ? 'Indian Female' : 'Indian Male'})
              </div>
              <h1 className="text-lg md:text-xl font-bold text-white tracking-tight">
                {selectedVoice.name} • {selectedVoice.ageRange} ({selectedVoice.badge})
              </h1>
              <p className="text-xs md:text-sm text-slate-400 max-w-2xl leading-normal">
                {selectedVoice.accent} • {selectedVoice.timbre}. Punctuation cadence: 125–145 WPM, dry studio acoustics, mandatory letter-by-letter pronunciation for <strong className="text-slate-200">“J-S-R Travels”</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono shrink-0">
              <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
                <span className="text-[10px] text-slate-500">VOICE CAST</span>
                <span className={`font-bold ${isFemale ? 'text-pink-400' : 'text-amber-400'}`}>
                  {isFemale ? 'FEMALE LEAD' : 'MALE LEAD'}
                </span>
              </div>
              <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
                <span className="text-[10px] text-slate-500">PACE</span>
                <span className="font-bold text-emerald-400">{speedWpm} WPM</span>
              </div>
              <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex flex-col items-center">
                <span className="text-[10px] text-slate-500">AUDIO</span>
                <span className="font-bold text-sky-400">24kHz WAV</span>
              </div>
            </div>
          </div>
        </section>

        {/* Free-Tier Quota Switch Notice */}
        {currentTake?.isQuotaExceeded && (
          <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 text-xs text-amber-200 flex items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Daily Free-Tier Quota Note:</strong> Free tier quota for Gemini TTS reached for today. The studio has seamlessly engaged the high-fidelity <strong>Studio Speech Engine ({selectedVoice.name} - {selectedVoice.gender === 'female' ? 'Indian Female' : 'Indian Male'})</strong>. Audio playback, teleprompter, and WAV exports remain active.
              </span>
            </div>
          </div>
        )}

        {/* Master Studio Player Deck */}
        <StudioPlayer
          currentTake={currentTake}
          onRegenerate={() => handleGenerate()}
          isGenerating={isGenerating}
        />

        {/* Interactive Indian Voice Selector (Men & Women) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <VoiceSelector
            selectedVoiceId={selectedVoiceId}
            onSelectVoice={handleVoiceChange}
            disabled={isGenerating}
          />
        </div>

        {/* Two-Column Studio Console: Script Editor & Voice Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Script Console & Presets (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              {/* Tabs */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('editor')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === 'editor'
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Script Director
                  </button>
                  <button
                    onClick={() => setActiveTab('library')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === 'library'
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Corporate Presets ({PRESET_SCRIPTS.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === 'history'
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Take Log ({takeHistory.length})
                  </button>
                </div>

                <button
                  onClick={restoreLockedPrompt}
                  className="flex items-center gap-1 text-[11px] text-amber-400/90 hover:text-amber-300 font-mono transition-colors"
                  title="Reset to Master Prompt input script"
                >
                  <RotateCcw className="w-3 h-3" />
                  Locked Script
                </button>
              </div>

              {/* Tab 1: Script Editor */}
              {activeTab === 'editor' && (
                <div className="space-y-4">
                  <div className="relative">
                    <textarea
                      value={scriptText}
                      onChange={(e) => {
                        setScriptText(e.target.value);
                        setSelectedPresetId('');
                      }}
                      rows={5}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm md:text-base text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/80 focus:ring-1 focus:ring-amber-500/50 transition-all font-sans leading-relaxed resize-none"
                      placeholder="Type or paste corporate narration script here..."
                    />

                    {/* Quick Tools Floating at bottom right */}
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      <button
                        onClick={insertPause}
                        className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[11px] font-mono text-slate-400 border border-slate-800 transition-colors cursor-pointer"
                        title="Insert subtle 0.5s pause ellipsis"
                      >
                        + Pause (...)
                      </button>
                    </div>
                  </div>

                  {/* Audit & Metrics Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400">
                        Words: <strong className="text-white">{wordCount}</strong>
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">
                        Est. Duration: <strong className="text-amber-400">~{estimatedSeconds}s</strong>
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">
                        Voice: <strong className={isFemale ? 'text-pink-400' : 'text-amber-400'}>{selectedVoice.name}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <FileCheck className={`w-3.5 h-3.5 ${containsBrand ? 'text-emerald-400' : 'text-slate-500'}`} />
                      <span className={containsBrand ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                        {containsBrand ? '“J-S-R Travels” rule applied' : 'Brand name check ready'}
                      </span>
                    </div>
                  </div>

                  {/* Primary Trigger Button */}
                  <button
                    onClick={() => handleGenerate()}
                    disabled={isGenerating || !scriptText.trim()}
                    className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2.5 cursor-pointer ${
                      isGenerating
                        ? 'bg-amber-600/70 text-slate-950 cursor-wait'
                        : isFemale
                        ? 'bg-gradient-to-r from-pink-500 to-amber-500 hover:from-pink-400 hover:to-amber-400 text-slate-950 shadow-pink-500/20 hover:scale-[1.01]'
                        : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-500/20 hover:scale-[1.01]'
                    }`}
                  >
                    {isGenerating ? (
                      <>
                        <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        Generating Voiceover with {selectedVoice.name} ({selectedVoice.gender === 'female' ? 'Female' : 'Male'})...
                      </>
                    ) : (
                      <>
                        <Mic2 className="w-5 h-5 text-slate-950" />
                        Generate Voiceover Take with {selectedVoice.name}
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Tab 2: Corporate Presets */}
              {activeTab === 'library' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400 mb-2">
                    Pre-scripted JSR Travels enterprise mobility campaigns calibrated to the 125–145 WPM delivery standard:
                  </p>
                  <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                    {PRESET_SCRIPTS.map((preset) => {
                      const isSelected = selectedPresetId === preset.id;
                      return (
                        <div
                          key={preset.id}
                          onClick={() => {
                            handlePresetSelect(preset);
                            setActiveTab('editor');
                          }}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                              : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                              {preset.title}
                              {preset.id === 'script-default' && (
                                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-mono">
                                  MASTER PROMPT
                                </span>
                              )}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              {preset.targetDuration}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 font-sans line-clamp-2 leading-relaxed">
                            "{preset.text}"
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                            <span>Tag: {preset.tag}</span>
                            <span className="text-amber-400/90 flex items-center gap-1 hover:underline">
                              Load & Record <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 3: Take History */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  {takeHistory.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs font-mono">
                      No takes recorded yet. Click Generate Voiceover to begin.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                      {takeHistory.map((take, idx) => (
                        <div
                          key={take.id}
                          className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-amber-400 font-semibold">
                                Take #{takeHistory.length - idx}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                                  take.voiceGender === 'female'
                                    ? 'bg-pink-950/60 text-pink-300 border border-pink-800/40'
                                    : 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
                                }`}
                              >
                                {take.voiceName} ({take.voiceGender === 'female' ? 'Female' : 'Male'})
                              </span>
                              <span className="text-slate-500 text-[10px]">
                                {new Date(take.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-slate-300 truncate font-sans text-xs">
                              {take.script}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setCurrentTake(take);
                              setScriptText(take.script);
                              setSelectedVoiceId(take.voiceProfile?.id || selectedVoiceId);
                            }}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors shrink-0 cursor-pointer"
                            title="Load Take into Master Monitor"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Studio Controls (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-semibold text-slate-100">
                    Acoustics & Pacing
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded">
                  CALIBRATED
                </span>
              </div>

              {/* Sub-setting: Emotional Direction */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>Emotional Nuance (Subtle Variation)</span>
                  <span className="text-[10px] font-mono text-slate-500">Corporate Spec</span>
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'corporate_confident',
                      label: 'Corporate Confident & Authoritative',
                      desc: 'Default: Composed, polished, dependable commercial delivery',
                    },
                    {
                      id: 'reassuring_dependable',
                      label: 'Reassuring & Trustworthy',
                      desc: 'Emphasizes passenger safety, on-time telematics, and care',
                    },
                    {
                      id: 'uplifting_inspirational',
                      label: 'Forward-Looking & Uplifting',
                      desc: 'Subtle optimism for business growth and talent satisfaction',
                    },
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setEmotionVariation(option.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        emotionVariation === option.id
                          ? 'bg-amber-500/10 border-amber-500/50 text-slate-100'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-200">
                        {option.label}
                      </div>
                      <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                        {option.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub-setting: Cadence Slider (125-145 WPM) */}
              <div className="space-y-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Cadence (Words Per Minute)</span>
                  <span className="font-mono text-amber-400 font-bold">{speedWpm} WPM</span>
                </div>
                <input
                  type="range"
                  min={125}
                  max={145}
                  step={1}
                  value={speedWpm}
                  onChange={(e) => setSpeedWpm(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>125 WPM (Composed)</span>
                  <span>135 WPM (Optimal)</span>
                  <span>145 WPM (Brisk)</span>
                </div>
              </div>

              {/* Sub-setting: Model Engine */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
                  <span>TTS Synthesis Model</span>
                  <span className="text-[10px] font-mono text-slate-500">Google GenAI</span>
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setModelName('gemini-3.8-flash-lite-tts')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      modelName === 'gemini-3.8-flash-lite-tts'
                        ? 'bg-amber-500/10 border-amber-500/50 text-slate-100'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-200">
                      Gemini 3.8 Flash Lite TTS
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Fast, ultra-clear corporate narration synthesis
                    </div>
                  </button>
                  <button
                    onClick={() => setModelName('gemini-3.8-flash-tts')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      modelName === 'gemini-3.8-flash-tts'
                        ? 'bg-amber-500/10 border-amber-500/50 text-slate-100'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-200">
                      Gemini 3.8 Flash TTS (Flagship Voice Studio)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Deeper acoustic depth and nuanced prosody shaping
                    </div>
                  </button>
                </div>
              </div>

              {/* Strict Audio Policy */}
              <div className="p-3 bg-slate-950/90 border border-slate-800 rounded-xl text-[11px] text-slate-400 space-y-1">
                <div className="text-slate-300 font-semibold flex items-center gap-1.5 font-mono">
                  <Info className="w-3.5 h-3.5 text-amber-400" />
                  AUDIO OUTPUT SPECIFICATION
                </div>
                <p>
                  • 24kHz Studio Master WAV. Voiceover only (no BGM or sound effects).
                </p>
                <p>
                  • Pronunciation: "J-S-R Travels" pronounced letter-by-letter.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Voice Specification Modal */}
      <VoiceSpecModal
        isOpen={isSpecModalOpen}
        onClose={() => setIsSpecModalOpen(false)}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            JSR Travels Enterprise Mobility © 2026. Authentic Indian Voices for Corporate India.
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Selected Voice: {selectedVoice.name} ({selectedVoice.gender === 'female' ? 'Female' : 'Male'})
          </span>
        </div>
      </footer>
    </div>
  );
}
