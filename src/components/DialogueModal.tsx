import { Volume2, X } from 'lucide-react';
import { CHARACTERS, NPC_PORTRAITS } from '../data/characters';
import { DialogueChoice, DialogueNode, HeroId } from '../types/game';

interface DialogueModalProps {
  node: DialogueNode;
  availableChoices: DialogueChoice[];
  isVoicePlaying: boolean;
  subtitleSize: 'sm' | 'md' | 'lg';
  onSelectChoice: (choice: DialogueChoice) => void;
  onAdvance: () => void;
  onReplayVoice: () => void;
  onClose: () => void;
}

export function DialogueModal({
  node,
  availableChoices,
  isVoicePlaying,
  subtitleSize,
  onSelectChoice,
  onAdvance,
  onReplayVoice,
  onClose,
}: DialogueModalProps) {
  const isHero = node.speaker in CHARACTERS;
  const charDef = isHero ? CHARACTERS[node.speaker as HeroId] : null;
  const npcPortrait = NPC_PORTRAITS[node.speaker];

  const textSizeClass =
    subtitleSize === 'lg'
      ? 'text-base sm:text-lg leading-relaxed'
      : subtitleSize === 'sm'
        ? 'text-xs sm:text-sm leading-relaxed'
        : 'text-sm sm:text-base leading-relaxed';

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/60 p-3 sm:items-center sm:p-6 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#11192c] shadow-2xl">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
          {/* Portrait */}
          <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-start">
            <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-amber-400/50 bg-slate-900 sm:h-28 sm:w-28">
              {charDef ? (
                <img
                  src={charDef.portraitUrl}
                  alt={charDef.name}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-200 ${
                    isVoicePlaying ? 'scale-105' : 'scale-100'
                  }`}
                />
              ) : npcPortrait ? (
                <img
                  src={npcPortrait}
                  alt={node.speakerName}
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover transition-transform duration-200 ${
                    isVoicePlaying ? 'scale-105' : 'scale-100'
                  }`}
                />
              ) : node.speaker === 'pigeon' ? (
                <div className="flex h-full w-full items-center justify-center bg-slate-800">
                  <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none">
                    <circle cx="32" cy="36" r="18" fill="#64748b" stroke="#0f172a" strokeWidth="2.5" />
                    <path d="M20 26 Q32 20 44 26" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="26" cy="32" r="3" fill="#fbbf24" />
                    <circle cx="38" cy="32" r="3" fill="#fbbf24" />
                    <circle cx="26" cy="32" r="1.4" fill="#0f172a" />
                    <circle cx="38" cy="32" r="1.4" fill="#0f172a" />
                    <polygon points="32,35 28,43 36,43" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.8" />
                  </svg>
                </div>
              ) : node.speaker === 'frog' ? (
                <div className="flex h-full w-full items-center justify-center bg-emerald-950/60">
                  <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none">
                    <ellipse cx="32" cy="39" rx="21" ry="15" fill="#22c55e" stroke="#052e16" strokeWidth="2.5" />
                    <circle cx="23" cy="22" r="7" fill="#4ade80" stroke="#052e16" strokeWidth="2" />
                    <circle cx="41" cy="22" r="7" fill="#4ade80" stroke="#052e16" strokeWidth="2" />
                    <circle cx="41" cy="22" r="9" stroke="#fbbf24" strokeWidth="2" />
                    <rect x="19" y="21" width="8" height="2.5" fill="#0f172a" />
                    <rect x="37" y="21" width="8" height="2.5" fill="#0f172a" />
                    <path d="M23 41 Q32 45 41 41" stroke="#052e16" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </div>
              ) : node.speaker === 'robot' ? (
                <div className="flex h-full w-full items-center justify-center bg-slate-800">
                  <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none">
                    <rect x="16" y="16" width="32" height="34" rx="6" fill="#64748b" stroke="#0f172a" strokeWidth="2.5" />
                    <circle cx="32" cy="29" r="7" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
                    <circle cx="32" cy="29" r="3" fill="#fef08a" />
                    <rect x="22" y="40" width="20" height="5" rx="2" fill="#0f172a" />
                    <line x1="32" y1="8" x2="32" y2="16" stroke="#fbbf24" strokeWidth="3" />
                    <circle cx="32" cy="7" r="3" fill="#fbbf24" />
                  </svg>
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-800 text-amber-300">
                  <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none">
                    <circle cx="32" cy="36" r="18" fill="#d98a3c" stroke="#0f172a" strokeWidth="2.5" />
                    <polygon points="18,24 22,10 30,22" fill="#d98a3c" stroke="#0f172a" strokeWidth="2.2" />
                    <polygon points="34,22 42,10 46,24" fill="#d98a3c" stroke="#0f172a" strokeWidth="2.2" />
                    <circle cx="26" cy="34" r="3.2" fill="#9ef05b" />
                    <circle cx="38" cy="34" r="3.2" fill="#9ef05b" />
                    <path d="M27 43 Q32 47 37 43" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </div>
            <div className="sm:hidden">
              <div className="font-display text-base font-bold text-amber-300">
                {node.speakerName}
              </div>
              <div className="text-xs text-slate-400">
                {isVoicePlaying ? 'Озвучується репліка...' : 'Діалог'}
              </div>
            </div>
          </div>

          {/* Speech + Choices */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="hidden sm:block">
                <span className="font-display text-lg font-bold text-amber-300">
                  {node.speakerName}
                </span>
                {isVoicePlaying && (
                  <span className="ml-2 text-xs text-amber-200/80">· Говорить</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onReplayVoice}
                  title="Повторити озвучку"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
                >
                  <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                  Повтор
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  title="Закрити діалог"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-300 hover:bg-slate-700 shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <p className={`text-slate-100 ${textSizeClass}`}>{node.text}</p>

            {/* Choices or Continue */}
            <div className="mt-1 flex flex-col gap-2">
              {availableChoices.length > 0 ? (
                availableChoices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => onSelectChoice(choice)}
                    className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border border-slate-700/90 bg-slate-900/90 px-3.5 py-2 text-left text-sm font-medium text-slate-100 transition-colors hover:border-amber-400/70 hover:bg-slate-800"
                  >
                    <span className="font-mono-num text-xs font-bold text-amber-400">
                      {idx + 1}.
                    </span>
                    <span>{choice.label}</span>
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={onAdvance}
                  className="min-h-[42px] self-end rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  {node.nextNodeId ? 'Далі' : 'Завершити розмову'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
