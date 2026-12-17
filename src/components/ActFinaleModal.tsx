import { Award, Compass, RotateCcw, Sparkles, X } from 'lucide-react';
import { FAIL_EVENTS } from '../data/dialogues';
import { SCENES } from '../data/scenes';
import { FAIL_EVENTS } from '../data/dialogues';
import { SCENES } from '../data/scenes';

interface ActFinaleModalProps {
  mode: 'act1' | 'full_game';
  failCount: number;
  unlockedFails: string[];
  inventoryCount: number;
  onEnterAct2?: () => void;
  onOpenJournal?: () => void;
  onContinue: () => void;
  onRestart: () => void;
}

export function ActFinaleModal({
  mode,
  failCount,
  unlockedFails,
  inventoryCount,
  onEnterAct2,
  onOpenJournal,
  onContinue,
  onRestart,
}: ActFinaleModalProps) {
  const isFullGame = mode === 'full_game';
  const playStyle =
    failCount === 0
      ? 'Ідеальний шпигун: жодного разу не попався в пастку!'
      : failCount <= 3
        ? 'Обережний майстер квестів із легким присмаком пригод.'
        : 'Справжній фанат Space Quest: зібрав купу смішних халеп!';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-amber-400/50 bg-[#11192c] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-amber-500/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-6 w-6 text-amber-400" />
            <h2 className="font-display text-lg font-extrabold text-amber-200">
              {isFullGame
                ? 'ПЕРЕМОГА! Усі 3 акти Blackout Quest пройдено!'
                : 'Акт 1 пройдено: Чайна приманка розкрита!'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onContinue}
            aria-label="Закрити"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-200">
          <p>
            {isFullGame
              ? 'Команда з Вінника, Зелі, Баби Галі та навіть непередбачуваного Хуйла повернула справжній Чарівний чайник, вимкнула Самовар-реактор і запалила світло в усьому містечку!'
              : 'Виявляється, на Водонапірній вежі була хитра приманка! Записка в чайнику веде прямо під землю Києва через люк «КИЇВ» — до «Генштабу Чайника».'}
          </p>

          <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-center">
            <div>
              <div className="font-mono-num text-xl font-bold text-amber-400">
                {isFullGame ? `${Object.keys(SCENES).length} / ${Object.keys(SCENES).length}` : `4 / ${Object.keys(SCENES).length}`}
              </div>
              <div className="text-[11px] text-slate-400">Локацій пройдено</div>
            </div>
            <div>
              <div className="font-mono-num text-xl font-bold text-rose-400">{failCount}</div>
              <div className="text-[11px] text-slate-400">
                Провалів ({unlockedFails.length}/{Object.keys(FAIL_EVENTS).length})
              </div>
            </div>
            <div>
              <div className="font-mono-num text-xl font-bold text-emerald-400">
                {inventoryCount}
              </div>
              <div className="text-[11px] text-slate-400">Трофеїв у сумці</div>
            </div>
          </div>

          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-200">
            <div className="mb-1 flex items-center gap-1.5 font-bold text-sky-300">
              <Sparkles className="h-4 w-4" />
              {isFullGame ? 'Оцінка проходження' : 'Акт 2 чекає під землею'}
            </div>
            {isFullGame
              ? playStyle
              : 'Можеш одразу спуститися у Підземний колектор (не забудь увімкнути Робочий ліхтар!) або ще дослідити село.'}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {!isFullGame && onEnterAct2 && (
              <button
                type="button"
                onClick={onEnterAct2}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                <Compass className="h-4 w-4" />
                Рушити в Акт 2
              </button>
            )}
            {isFullGame && onOpenJournal && (
              <button
                type="button"
                onClick={onOpenJournal}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                <Award className="h-4 w-4" />
                Журнал провалів ({unlockedFails.length}/{Object.keys(FAIL_EVENTS).length})
              </button>
            )}
            <button
              type="button"
              onClick={onContinue}
              className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            >
              {isFullGame ? 'Залишитись на святі' : 'Ще погуляти'}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Спочатку
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
