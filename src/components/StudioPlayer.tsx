import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Volume2,
  VolumeX,
  FileText,
  Share2,
  Check,
  Headphones,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { AudioVisualizer } from './AudioVisualizer';
import { VoiceGenerationResult, speakWithBrowserEngine } from '../services/voiceService';

interface StudioPlayerProps {
  currentTake: VoiceGenerationResult | null;
  onRegenerate?: () => void;
  isGenerating?: boolean;
}

export function StudioPlayer({ currentTake, onRegenerate, isGenerating }: StudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // When take changes, reset player
  useEffect(() => {
    if (!currentTake) return;
    setIsPlaying(false);
    setCurrentTime(0);
    setActiveWordIndex(-1);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = currentTake.audioUrl;
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [currentTake?.id]);

  // Audio element listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      const curDur = audio.duration || currentTake?.durationSec || 1;
      setDuration(curDur);

      // Teleprompter highlight computation
      if (currentTake?.script) {
        const words = currentTake.script.split(/\s+/).filter(Boolean);
        if (words.length > 0) {
          const ratio = audio.currentTime / curDur;
          const wordIdx = Math.min(words.length - 1, Math.floor(ratio * words.length));
          setActiveWordIndex(wordIdx);
        }
      }
    };

    const handleLoadedMetadata = () => {
      const d = audio.duration;
      if (d && !isNaN(d) && isFinite(d)) {
        setDuration(d);
      } else if (currentTake?.durationSec) {
        setDuration(currentTake.durationSec);
      }
    };

    const handleEnded = () => {
      if (isLooping) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
        setActiveWordIndex(-1);
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTake, isLooping]);

  const togglePlay = () => {
    if (!currentTake) return;

    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } else {
      // Start playback
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((e) => {
        console.warn('Audio playback issue, attempting browser speech synthesis sync:', e);
        // If audio buffer fails, fallback to speech synthesis
        speakWithBrowserEngine(
          currentTake.script,
          currentTake.voiceProfile,
          () => setIsPlaying(true),
          () => {
            setIsPlaying(false);
            setCurrentTime(0);
          },
          (charIdx) => {
            // Rough word highlight
            const textSoFar = currentTake.script.substring(0, charIdx);
            const wordsSoFar = textSoFar.split(/\s+/).filter(Boolean).length;
            setActiveWordIndex(wordsSoFar);
          }
        );
      });
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.volume = !isMuted ? 0 : volume;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const downloadWavFile = () => {
    if (!currentTake) return;
    const url = currentTake.audioUrl;
    const a = document.createElement('a');
    a.href = url;
    a.download = `JSR_Travels_Voiceover_${currentTake.id}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  const downloadProductionMetadata = () => {
    if (!currentTake) return;
    const meta = {
      project: 'JSR Travels Corporate Voiceover Production',
      takeId: currentTake.id,
      brand: 'JSR Travels',
      clientUse: 'Enterprise Employee Transportation & Mobility',
      voiceIdentity: {
        narrator: 'Indian Male, 30–38 years old',
        accent: 'Natural, neutral Indian English with South Indian pronunciation influence',
        character: 'Warm, confident, mature, trustworthy, polished, reassuring corporate narrator',
        pitch: 'Medium to medium-low baritone with resonant chest tone',
        cadence: '125–145 words per minute',
        audioFormat: 'WAV 24kHz Mono, Dry Close-Mik',
        musicOrEffects: 'None (Voiceover only strictly enforced)',
      },
      scriptInput: currentTake.script,
      wordCount: currentTake.wordCount,
      estimatedDurationSeconds: currentTake.durationSec,
      modelUsed: currentTake.modelUsed,
      voiceConfig: currentTake.voiceName,
      emotionStyle: currentTake.emotionVariation,
      generatedAt: currentTake.createdAt,
    };

    const blob = new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JSR_Travels_SpecCard_${currentTake.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const copyScript = () => {
    if (!currentTake) return;
    navigator.clipboard.writeText(currentTake.script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || !isFinite(secs)) return '00:00.0';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const tenths = Math.floor((secs % 1) * 10);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${tenths}`;
  };

  const words = currentTake?.script.split(/\s+/).filter(Boolean) || [];
  const progressRatio = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-md flex flex-col gap-5">
      {/* Hidden audio element */}
      <audio ref={audioRef} preload="metadata" />

      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-slate-100 tracking-tight">
                Studio Master Audio Monitor
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-medium tracking-wide bg-amber-500/10 text-amber-400 border border-amber-500/20">
                24kHz MASTER
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-slate-400">
                {currentTake ? (
                  <>
                    Take: <span className="text-slate-300 font-mono">{currentTake.id}</span> • Voice:{' '}
                    <span className="text-amber-400 font-semibold">{currentTake.voiceName}</span> ({currentTake.voiceGender === 'female' ? 'Indian Female' : 'Indian Male'}) • {currentTake.modelUsed}
                  </>
                ) : (
                  'No audio generated yet. Ready to master.'
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Action badges & Download */}
        {currentTake && (
          <div className="flex items-center gap-2">
            <button
              onClick={downloadWavFile}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium text-xs rounded-lg transition-colors shadow-sm cursor-pointer"
              title="Download 24kHz Studio Master WAV"
            >
              {downloadSuccess ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {downloadSuccess ? 'Downloaded WAV' : 'Export Master WAV'}
            </button>
            <button
              onClick={downloadProductionMetadata}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg transition-colors border border-slate-700 cursor-pointer"
              title="Export Audio Production Spec Card (JSON)"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Spec Card</span>
            </button>
          </div>
        )}
      </div>

      {/* Real-time Oscilloscope & Spectrum Visualizer */}
      <AudioVisualizer
        isPlaying={isPlaying}
        audioElement={audioRef.current}
        progress={progressRatio}
      />

      {/* Teleprompter Display with active karaoke highlighting */}
      <div className="relative bg-slate-950/70 border border-slate-800/80 rounded-xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" />
            Synchronized Studio Teleprompter
          </span>
          <button
            onClick={copyScript}
            className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Share2 className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy Script'}
          </button>
        </div>

        <p className="text-base md:text-lg leading-relaxed font-sans text-slate-300">
          {words.length > 0 ? (
            words.map((word, idx) => {
              const isCurrent = idx === activeWordIndex;
              const isPast = idx < activeWordIndex;
              return (
                <span
                  key={idx}
                  className={`inline-block mr-1.5 transition-all duration-150 rounded px-1 py-0.5 ${
                    isCurrent
                      ? 'bg-amber-500/30 text-amber-200 font-medium scale-105 shadow-sm ring-1 ring-amber-500/50'
                      : isPast
                      ? 'text-slate-100 font-medium'
                      : 'text-slate-400'
                  }`}
                >
                  {word}
                </span>
              );
            })
          ) : (
            <span className="italic text-slate-500">
              Select or type a script to begin studio voiceover playback.
            </span>
          )}
        </p>

        {/* Pronunciation Rule Compliance Notice */}
        <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span className="text-emerald-400/90 flex items-center gap-1">
            ✓ Phonetic Lock: "J-S-R Travels" pronounced as distinct initial letters
          </span>
          <span>125–145 WPM CADENCE</span>
        </div>
      </div>

      {/* Scrub bar & Timecode */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="text-amber-400 font-semibold">{formatTime(currentTime)}</span>
          <span className="text-slate-500">/</span>
          <span>{formatTime(duration || currentTake?.durationSec || 0)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={duration || currentTake?.durationSec || 1}
          step={0.05}
          value={currentTime}
          onChange={handleSeek}
          disabled={!currentTake}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 transition-all hover:bg-slate-700"
        />
      </div>

      {/* Transport Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3">
          {/* Main Play / Pause */}
          <button
            onClick={togglePlay}
            disabled={!currentTake || isGenerating}
            className={`w-12 h-12 rounded-xl flex items-center justify-center font-semibold text-slate-950 transition-all shadow-lg cursor-pointer ${
              !currentTake
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : isPlaying
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 ring-4 ring-amber-500/20'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 hover:scale-105'
            }`}
            title={isPlaying ? 'Pause (Space)' : 'Play Voiceover (Space)'}
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-slate-950" /> : <Play className="w-6 h-6 fill-slate-950 ml-0.5" />}
          </button>

          {/* Reset button */}
          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.currentTime = 0;
                setCurrentTime(0);
                setActiveWordIndex(-1);
              }
            }}
            disabled={!currentTake}
            className="p-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
            title="Return to start"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Loop toggle */}
          <button
            onClick={() => setIsLooping(!isLooping)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
              isLooping
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'bg-slate-800/60 text-slate-400 border-slate-700/60 hover:text-slate-200'
            }`}
            title="Loop playback"
          >
            LOOP
          </button>
        </div>

        {/* Speed selectors */}
        <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
          <span className="text-[11px] font-mono text-slate-500 px-1.5 flex items-center gap-1">
            <Sliders className="w-3 h-3" /> SPEED:
          </span>
          {[0.85, 1.0, 1.15].map((rate) => (
            <button
              key={rate}
              onClick={() => handleRateChange(rate)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                playbackRate === rate
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>

        {/* Volume slider */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1"
          >
            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>
      </div>
    </div>
  );
}
