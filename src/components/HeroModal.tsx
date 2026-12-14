import { Check, X } from 'lucide-react';
import { HERO_LIST } from '../data/characters';
import { HeroId } from '../types/game';

interface HeroModalProps {
  activeHero: HeroId;
  onSelectHero: (id: HeroId) => void;
  onClose: () => void;
}

export function HeroModal({ activeHero, onSelectHero, onClose }: HeroModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#11192c] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Вибір героя</h2>
            <p className="text-xs text-slate-400">
              Перемикайся будь-коли — кожен має власні репліки та особливий підхід до загадок.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {HERO_LIST.map((hero) => {
            const isSelected = hero.id === activeHero;
            return (
              <button
                key={hero.id}
                type="button"
                onClick={() => onSelectHero(hero.id)}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  isSelected
                    ? 'border-amber-400 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <img
                  src={hero.portraitUrl}
                  alt={hero.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-lg border border-slate-700 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-bold text-white">
                      {hero.name}
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-amber-400" />}
                  </div>
                  <div className="text-xs font-medium text-amber-300/90">{hero.role}</div>
                  <p className="mt-1 text-xs leading-snug text-slate-300">{hero.skill}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
