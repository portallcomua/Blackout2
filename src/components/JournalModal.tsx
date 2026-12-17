import { Award, CheckCircle2, Lock, Sparkles, X, Zap } from 'lucide-react';
import { FAIL_EVENTS } from '../data/dialogues';

interface JournalModalProps {
  unlockedFails: string[];
  questFlags: Record<string, boolean>;
  failCount: number;
  inventoryCount: number;
  onClose: () => void;
}

const ACHIEVEMENTS = [
  {
    id: 'ach_shed',
    title: 'Секрет 1963 року',
    desc: 'Відкрив сарай і знайшов план «Великий Чай».',
    check: (f: Record<string, boolean>) => Boolean(f.act1_shed_complete),
  },
  {
    id: 'ach_act1',
    title: 'Мисливець за чайниками',
    desc: 'Визволив чайник із Водонапірної вежі та завершив Акт 1.',
    check: (f: Record<string, boolean>) => Boolean(f.act1_complete || f.manhole_unlocked),
  },
  {
    id: 'ach_collector',
    title: 'Учень Жаби-філософа',
    desc: 'Розгадав підземний шифр «49 → 21 → 7» і здобув перепустку РЕМ.',
    check: (f: Record<string, boolean>) => Boolean(f.took_access_card && f.collector_code_seen),
  },
  {
    id: 'ach_petro',
    title: 'Майстер колискових',
    desc: 'Приспав охоронця Петра або перехитрив турнікет «АнтиЗайчик».',
    check: (f: Record<string, boolean>) => Boolean(f.turnstile_passed),
  },
  {
    id: 'ach_bunker',
    title: 'Приборкувач Самовар-реактора',
    desc: 'Вимкнув гігантський самовар у «Генштабі Чайника».',
    check: (f: Record<string, boolean>) => Boolean(f.samovar_disabled),
  },
  {
    id: 'ach_markets',
    title: 'Ревізор супермаркетів',
    desc: 'Побував у «Сільпо», «Форі» та «АТБ-Маркеті» під час блекауту.',
    check: (f: Record<string, boolean>) =>
      Boolean(f.visited_silpo && f.visited_fora && f.visited_atb),
  },
  {
    id: 'ach_markets',
    title: 'Ревізор супермаркетів',
    desc: 'Побував у «Сільпо», «Форі» та «АТБ-Маркеті» під час блекауту.',
    check: (f: Record<string, boolean>) =>
      Boolean(f.visited_silpo && f.visited_fora && f.visited_atb),
  },
  {
    id: 'ach_win',
    title: 'Світло і борщ врятовано!',
    desc: 'Пройшов фінал усіма 4 героями та повернув світло містечку.',
    check: (f: Record<string, boolean>) => Boolean(f.act3_complete),
  },
];

export function JournalModal({
  unlockedFails,
  questFlags,
  failCount,
  inventoryCount,
  onClose,
}: JournalModalProps) {
  const allFails = Object.values(FAIL_EVENTS);
  const doneAch = ACHIEVEMENTS.filter((a) => a.check(questFlags)).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#11192c] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Журнал провалів та досягнень
              </h2>
              <p className="text-xs text-slate-400">
                Провалів знайдено: {unlockedFails.length}/{allFails.length} · Досягнень:{' '}
                {doneAch}/{ACHIEVEMENTS.length} · Трофеїв: {inventoryCount} · Халеп усього:{' '}
                {failCount}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Achievements */}
        <div className="mt-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Сюжетні досягнення
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = ach.check(questFlags);
              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                    unlocked
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : 'border-slate-800 bg-slate-900/60 opacity-65'
                  }`}
                >
                  {unlocked ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{ach.title}</div>
                    <div className="text-[11px] leading-snug text-slate-400">{ach.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Comedic Fails */}
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-rose-300">
            <Zap className="h-3.5 w-3.5" />
            Колекція комедійних провалів Space Quest ({unlockedFails.length}/{allFails.length})
          </h3>
          <div className="space-y-2">
            {allFails.map((fail) => {
              const isOpen = unlockedFails.includes(fail.id);
              return (
                <div
                  key={fail.id}
                  className={`rounded-xl border p-3 ${
                    isOpen
                      ? 'border-rose-500/40 bg-rose-950/20'
                      : 'border-slate-800 bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">
                      {isOpen ? fail.title : 'Таємний провал (ще не знайдено)'}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isOpen ? 'text-rose-300' : 'text-slate-500'
                      }`}
                    >
                      {isOpen ? 'Відкрито' : 'Заблоковано'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {isOpen
                      ? fail.narratorLine
                      : 'Експериментуй із небезпечними кнопками, темними тунелями та діями Хуйла!'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
