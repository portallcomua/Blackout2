import { useState } from 'react';
import { Check, Gauge, X, Zap } from 'lucide-react';

interface PhasePuzzleModalProps {
  hasCodeHint: boolean;
  onSolve: () => void;
  onOverloadFail: () => void;
  onClose: () => void;
}

export function PhasePuzzleModal({
  hasCodeHint,
  onSolve,
  onOverloadFail,
  onClose,
}: PhasePuzzleModalProps) {
  const [f1, setF1] = useState(4);
  const [f2, setF2] = useState(5);
  const [f3, setF3] = useState(3);

  const match1 = f1 === 7;
  const match2 = f2 === 2;
  const match3 = f3 === 1;
  const allBalanced = match1 && match2 && match3;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#11192c] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <Gauge className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Пульт розподілу фаз бункера
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-slate-300">
            Вирівняйте три фази живлення Самовар-реактора!{' '}
            {hasCodeHint ? (
              <span className="font-semibold text-amber-300">
                Підказка з колектора («49 → 21 → 7» ÷ 7): встановіть 7 · 2 · 1.
              </span>
            ) : (
              <span className="text-slate-400">
                Підказка лежить на інструментальному столі праворуч або у шифрі 49 → 21 → 7.
              </span>
            )}
          </p>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            {[
              { label: 'Фаза А', val: f1, set: setF1, ok: match1 },
              { label: 'Фаза Б', val: f2, set: setF2, ok: match2 },
              { label: 'Фаза В', val: f3, set: setF3, ok: match3 },
            ].map((ch) => (
              <div key={ch.label} className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-400">{ch.label}</span>
                <button
                  type="button"
                  onClick={() => ch.set((v) => (v >= 9 ? 1 : v + 1))}
                  className="h-8 w-full rounded-lg border border-slate-700 bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
                >
                  +
                </button>
                <div
                  className={`font-mono-num flex h-12 w-full items-center justify-center rounded-xl border text-xl font-extrabold ${
                    ch.ok
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-slate-950 text-amber-300'
                  }`}
                >
                  {ch.val}
                </div>
                <button
                  type="button"
                  onClick={() => ch.set((v) => (v <= 1 ? 9 : v - 1))}
                  className="h-8 w-full rounded-lg border border-slate-700 bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
                >
                  -
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              disabled={!allBalanced}
              onClick={onSolve}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              <Check className="h-4 w-4" />
              {allBalanced ? 'Вирівняти фази й вимкнути Самовар' : 'Підберіть вірні значення фаз'}
            </button>

            <button
              type="button"
              onClick={onOverloadFail}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/60"
            >
              <Zap className="h-3.5 w-3.5" />
              Просто перерізати червоний дріт навмання
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
