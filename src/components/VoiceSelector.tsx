import { useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { VoiceProfile, VOICE_PROFILES, speakWithBrowserEngine } from '../services/voiceService';

interface VoiceSelectorProps {
  selectedVoiceId: string;
  onSelectVoice: (voice: VoiceProfile) => void;
  disabled?: boolean;
}

export function VoiceSelector({ selectedVoiceId, onSelectVoice, disabled }: VoiceSelectorProps) {
  const [genderFilter, setGenderFilter] = useState<'all' | 'male' | 'female'>('all');
  const [auditioningId, setAuditioningId] = useState<string | null>(null);

  const filteredVoices = VOICE_PROFILES.filter((v) => {
    if (genderFilter === 'all') return true;
    return v.gender === genderFilter;
  });

  const handleAudition = (e: React.MouseEvent, voice: VoiceProfile) => {
    e.stopPropagation();
    if (auditioningId === voice.id) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setAuditioningId(null);
      return;
    }

    setAuditioningId(voice.id);
    const sampleLine = `Hello, I am ${voice.name}. This is a preview of my voice for your project.`;

    speakWithBrowserEngine(
      sampleLine,
      voice,
      () => setAuditioningId(voice.id),
      () => setAuditioningId(null)
    );
  };

  const selectedVoice = VOICE_PROFILES.find((v) => v.id === selectedVoiceId) || VOICE_PROFILES[0];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-300">
          Voice
        </span>

        <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
          {(['all', 'male', 'female'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setGenderFilter(filter)}
              className={`px-2 py-0.5 rounded-md capitalize transition-colors cursor-pointer ${
                genderFilter === filter
                  ? 'bg-slate-800 text-white font-medium'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {filter === 'all' ? 'All' : filter === 'male' ? 'Men' : 'Women'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {filteredVoices.map((voice) => {
          const isSelected = selectedVoiceId === voice.id;
          const isFemale = voice.gender === 'female';
          const isAuditioning = auditioningId === voice.id;

          return (
            <div
              key={voice.id}
              onClick={() => !disabled && onSelectVoice(voice)}
              className={`px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                isSelected
                  ? isFemale
                    ? 'bg-pink-500/10 border-pink-500/60 text-white'
                    : 'bg-amber-500/10 border-amber-500/60 text-white'
                  : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{voice.name}</div>
                <div className="text-[11px] text-slate-400 truncate">
                  {isFemale ? 'Female' : 'Male'} · {voice.badge}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => handleAudition(e, voice)}
                className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                  isAuditioning
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title={isAuditioning ? 'Stop preview' : `Preview ${voice.name}`}
              >
                {isAuditioning ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-400">
        {selectedVoice.description}
      </p>
    </div>
  );
}
