import { useState } from 'react';
import { X, Copy, Check, ShieldCheck, Lock, Mic, Radio, Award } from 'lucide-react';
import { MASTER_PROMPT_DOC } from '../services/voiceService';

interface VoiceSpecModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VoiceSpecModal({ isOpen, onClose }: VoiceSpecModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(MASTER_PROMPT_DOC);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-100">
                  Master Voice Generation Specification
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider">
                  Identity Locked
                </span>
              </div>
              <p className="text-xs text-slate-400">
                JSR Travels Corporate Enterprise Mobility • Fixed Voiceover Identity
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Spec Overview Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950/40 border-b border-slate-800 text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase">Voice Cast</span>
            <span className="text-amber-400 font-semibold">Indian Men & Women (4+4)</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase">Accent Cadence</span>
            <span className="text-slate-200">South & Pan-Indian Corporate</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase">Tempo</span>
            <span className="text-emerald-400 font-semibold">125–145 WPM</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
            <span className="text-slate-500 block text-[10px] uppercase">Acoustics</span>
            <span className="text-sky-400">Dry Close-Mic (No SFX)</span>
          </div>
        </div>

        {/* Scrollable Specification Document */}
        <div className="p-5 overflow-y-auto space-y-4 font-sans text-xs md:text-sm text-slate-300 leading-relaxed bg-slate-900/60">
          <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-amber-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-300 font-semibold mb-0.5">
                Indian Voice Identity Consistency Standard
              </strong>
              Each voice profile (men and women) adheres strictly to authentic Indian English corporate articulation, controlled cadence (125–145 WPM), dry close-mic studio recording, and letter-by-letter pronunciation for “J-S-R Travels”.
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider font-mono">
              <Mic className="w-4 h-4 text-amber-400" />
              1. Indian Voice Profiles (Men & Women)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="font-semibold text-amber-400 block">Men Profiles:</span>
                <p>• <strong>Rajesh:</strong> 30–38yo, South Indian English, rich baritone, flagship corporate narrator.</p>
                <p>• <strong>Arjun:</strong> 28–34yo, urban executive, agile, tech-forward, energetic baritone-tenor.</p>
                <p>• <strong>Vikram:</strong> 40–48yo, senior director, low grounded baritone, maximum safety assurance.</p>
                <p>• <strong>Dev:</strong> 32–36yo, commercial broadcast anchor, crisp television advertising tone.</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                <span className="font-semibold text-pink-400 block">Women Profiles:</span>
                <p>• <strong>Priya:</strong> 30–36yo, South Indian executive elegance, silky smooth, pristine corporate poise.</p>
                <p>• <strong>Ananya:</strong> 26–32yo, modern mobility host, bright, contemporary metro Indian English.</p>
                <p>• <strong>Lakshmi:</strong> 38–46yo, senior relations director, deep acoustic warmth, calming authority.</p>
                <p>• <strong>Meera:</strong> 29–35yo, brand commercial storyteller, melodic and uplifting enterprise narration.</p>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <h4 className="font-semibold text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider font-mono">
              <Award className="w-4 h-4 text-emerald-400" />
              2. Pronunciation Rules
            </h4>
            <p className="text-slate-300">
              Preserve the exact wording and intended meaning. If the script contains <strong>“JSR Travels,”</strong> pronounce it consistently as <strong>“J-S-R Travels,”</strong> with each initial spoken clearly as an individual letter.
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800">
            <h4 className="font-semibold text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider font-mono">
              <Radio className="w-4 h-4 text-sky-400" />
              3. Audio Output Rules
            </h4>
            <p className="text-slate-300">
              <strong>Voiceover only.</strong> Absolutely no background music, instrumental music, sound effects, environmental ambience, cinematic impacts, or additional voices. Begin directly with the supplied script and finish naturally after its final word.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-700 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
            {copied ? 'Copied Master Spec' : 'Copy Full Spec Prompt'}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
