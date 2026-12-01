import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Download, Volume2, VolumeX, Check } from 'lucide-react';
import { AudioVisualizer } from './AudioVisualizer';
import {
  VoiceGenerationResult,
  downloadTakeAudio,
  getAudioFileExtension,
  speakWithBrowserEngine,
} from '../services/voiceService';

interface StudioPlayerProps {
  currentTake: VoiceGenerationResult;
  isGenerating?: boolean;
}

export function StudioPlayer({ currentTake, isGenerating }: StudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(currentTake.durationSec || 0);

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = currentTake.audioUrl || '';
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.volume = isMuted ? 0 : 1;
    }
  }, [currentTake.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || currentTake.durationSec || 1);
    };

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentTake]);

  const playWithSpeechFallback = () => {
    speakWithBrowserEngine(
      currentTake.script,
      currentTake.voiceProfile,
      () => setIsPlaying(true),
      () => {
        setIsPlaying(false);
        setCurrentTime(0);
      },
      undefined,
      Math.round((currentTake.speedWpm || 135) * playbackRate)
    );
  };

  const togglePlay = () => {
    const audio = audioRef.current;

    if (isPlaying) {
      if (audio) audio.pause();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }

    if (!currentTake.audioUrl || !audio) {
      playWithSpeechFallback();
      return;
    }

    audio.play().then(() => {
      setIsPlaying(true);
    }).catch(() => {
      playWithSpeechFallback();
    });
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current && currentTake.audioUrl) {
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
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.volume = nextMuted ? 0 : 1;
    }
  };

  const fileExt = getAudioFileExtension(currentTake.mimeType);

  const downloadAudioFile = () => {
    if (!downloadTakeAudio(currentTake)) return;
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || !isFinite(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressRatio = duration > 0 ? currentTime / duration : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-lg">
      <audio ref={audioRef} preload="metadata" />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-300">
          <span className="font-semibold text-white">{currentTake.voiceName}</span>
          <span className="text-slate-500 mx-1.5">·</span>
          <span className="text-slate-400">{currentTake.modelUsed}</span>
        </div>

        <button
          onClick={downloadAudioFile}
          disabled={!currentTake.audioUrl}
          title={
            currentTake.audioUrl
              ? `Download AI-generated ${fileExt.toUpperCase()} audio`
              : 'Download requires AI-generated audio (configure GEMINI_API_KEY in .env)'
          }
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
        >
          {downloadSuccess ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
          {downloadSuccess
            ? 'Downloaded'
            : currentTake.audioUrl
            ? `Download ${fileExt.toUpperCase()}`
            : 'Download Unavailable'}
        </button>
      </div>

      {currentTake.audioUrl && (
        <AudioVisualizer
          isPlaying={isPlaying}
          audioElement={audioRef.current}
          progress={progressRatio}
        />
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          disabled={isGenerating}
          className="w-10 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-slate-950" />
          ) : (
            <Play className="w-4 h-4 fill-slate-950 ml-0.5" />
          )}
        </button>

        <span className="text-xs font-mono text-slate-400 w-9 text-right shrink-0">
          {formatTime(currentTime)}
        </span>

        <input
          type="range"
          min={0}
          max={duration || currentTake.durationSec || 1}
          step={0.05}
          value={currentTime}
          onChange={handleSeek}
          disabled={!currentTake.audioUrl}
          className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-40"
        />

        <span className="text-xs font-mono text-slate-500 w-9 shrink-0">
          {formatTime(duration || currentTake.durationSec || 0)}
        </span>

        <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800">
          {[0.85, 1.0, 1.15].map((rate) => (
            <button
              key={rate}
              onClick={() => handleRateChange(rate)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                playbackRate === rate
                  ? 'bg-slate-800 text-amber-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>

        {currentTake.audioUrl && (
          <button
            onClick={toggleMute}
            className="text-slate-400 hover:text-slate-200 p-1.5 transition-colors cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}
