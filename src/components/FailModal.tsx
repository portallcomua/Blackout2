import { RotateCcw, Zap } from 'lucide-react';
import { FailEvent } from '../types/game';

interface FailModalProps {
  fail: FailEvent;
  failCount: number;
  onRewind: () => void;
}

export function FailModal({ fail, failCount, onRewind }: FailModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-rose-500/40 bg-[#141422] p-6 shadow-2xl">
        <div className="flex items-center gap-3 text-rose-400">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-rose-300/80">
              Комедійний провал · Спроба #{failCount}
            </div>
            <h2 className="font-display text-xl font-extrabold text-white">{fail.title}</h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-200">{fail.narratorLine}</p>

        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm italic text-amber-200">
          «{fail.heroReaction}»
        </div>

        {fail.bonusNotice && (
          <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs font-medium text-emerald-200">
            {fail.bonusNotice}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onRewind}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            Відмотати на мить назад
          </button>
        </div>
      </div>
    </div>
  );
}
