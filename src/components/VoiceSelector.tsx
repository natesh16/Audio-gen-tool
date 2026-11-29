import { useState } from 'react';
import { User, Users, Volume2, Check, Sparkles, Shield, Heart } from 'lucide-react';
import { IndianVoiceProfile, INDIAN_VOICE_PROFILES, speakWithBrowserEngine } from '../services/voiceService';

interface VoiceSelectorProps {
  selectedVoiceId: string;
  onSelectVoice: (voice: IndianVoiceProfile) => void;
  disabled?: boolean;
}

export function VoiceSelector({ selectedVoiceId, onSelectVoice, disabled }: VoiceSelectorProps) {
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [auditioningId, setAuditioningId] = useState<string | null>(null);

  const filteredVoices = INDIAN_VOICE_PROFILES.filter((v) => {
    if (genderFilter === 'all') return true;
    return v.gender === genderFilter;
  });

  const handleAudition = (e: React.MouseEvent, voice: IndianVoiceProfile) => {
    e.stopPropagation();
    if (auditioningId === voice.id) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setAuditioningId(null);
      return;
    }

    setAuditioningId(voice.id);
    const sampleLine =
      voice.gender === 'male'
        ? `Hello, I am ${voice.name}. Welcome to JSR Travels corporate mobility, where punctuality and safety drive your business forward.`
        : `Hello, I am ${voice.name}. Partner with JSR Travels for seamless executive transportation and employee peace of mind.`;

    speakWithBrowserEngine(
      sampleLine,
      voice,
      () => setAuditioningId(voice.id),
      () => setAuditioningId(null)
    );
  };

  return (
    <div className="space-y-3">
      {/* Gender Filter Header */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider font-mono">
          <Users className="w-3.5 h-3.5 text-amber-400" />
          Indian Tone Voices ({INDIAN_VOICE_PROFILES.length})
        </label>

        {/* Gender Toggle Pills */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
          <button
            type="button"
            onClick={() => setGenderFilter('all')}
            className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
              genderFilter === 'all'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All (8)
          </button>
          <button
            type="button"
            onClick={() => setGenderFilter('male')}
            className={`px-2 py-0.5 rounded transition-colors cursor-pointer flex items-center gap-1 ${
              genderFilter === 'male'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Men (4)
          </button>
          <button
            type="button"
            onClick={() => setGenderFilter('female')}
            className={`px-2 py-0.5 rounded transition-colors cursor-pointer flex items-center gap-1 ${
              genderFilter === 'female'
                ? 'bg-pink-500 text-slate-950 font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Women (4)
          </button>
        </div>
      </div>

      {/* Voice Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
        {filteredVoices.map((voice) => {
          const isSelected = selectedVoiceId === voice.id;
          const isFemale = voice.gender === 'female';
          const isAuditioning = auditioningId === voice.id;

          return (
            <div
              key={voice.id}
              onClick={() => !disabled && onSelectVoice(voice)}
              className={`p-3 rounded-xl border text-left transition-all relative group cursor-pointer ${
                isSelected
                  ? isFemale
                    ? 'bg-pink-950/20 border-pink-500/60 shadow-lg shadow-pink-500/10 ring-1 ring-pink-500/30'
                    : 'bg-amber-950/20 border-amber-500/60 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/80'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {/* Top row: Name, Gender badge, Audition button */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      isFemale
                        ? 'bg-pink-500/15 text-pink-400 border border-pink-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {voice.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-100">{voice.name}</span>
                      <span
                        className={`text-[9px] font-mono px-1.5 py-0.2 rounded-full border ${
                          isFemale
                            ? 'bg-pink-950/40 text-pink-300 border-pink-800/50'
                            : 'bg-amber-950/40 text-amber-300 border-amber-800/50'
                        }`}
                      >
                        {isFemale ? 'Female' : 'Male'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      {voice.ageRange}
                    </span>
                  </div>
                </div>

                {/* Audition / Preview Button */}
                <button
                  type="button"
                  onClick={(e) => handleAudition(e, voice)}
                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                    isAuditioning
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 animate-pulse'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                  }`}
                  title={isAuditioning ? 'Stop Audition' : `Audition ${voice.name}'s voice tone`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Accent & Timbre Highlights */}
              <div className="text-[11px] text-slate-300 leading-tight mb-2 line-clamp-2">
                {voice.description}
              </div>

              {/* Badges / Characteristic Footer */}
              <div className="flex flex-wrap items-center justify-between gap-1 pt-1.5 border-t border-slate-800/60 text-[10px] font-mono">
                <span
                  className={`truncate max-w-[140px] ${
                    isFemale ? 'text-pink-300' : 'text-amber-300'
                  }`}
                >
                  {voice.badge}
                </span>

                {isSelected ? (
                  <span
                    className={`flex items-center gap-1 font-bold ${
                      isFemale ? 'text-pink-400' : 'text-amber-400'
                    }`}
                  >
                    <Check className="w-3 h-3" /> ACTIVE
                  </span>
                ) : (
                  <span className="text-slate-500 group-hover:text-slate-400">Select</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
