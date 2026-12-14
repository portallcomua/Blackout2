import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export function PWAInstallButton({ variant = 'panel' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (variant === 'compact') {
    if (!isInstallable) return null;
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Встановити</span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-amber-400" />
          <div>
            <div className="text-xs font-bold text-white">Грати як застосунок на телефоні</div>
            <div className="text-[11px] text-slate-400">
              {isInstallable
                ? 'Готово до встановлення на головний екран без браузерної панелі.'
                : isInIframe
                  ? 'Для прямого встановлення відкрийте гру в окремій вкладці Chrome/Safari.'
                  : 'Працює офлайн після першого відкриття.'}
            </div>
          </div>
        </div>

        {isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-500 px-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Встановити гру
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Smartphone className="h-3.5 w-3.5 text-amber-400" />
            {isIOS ? 'Інструкція iPhone' : 'Як встановити'}
          </button>
        )}
      </div>

      {showGuide && (
        <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3 text-xs leading-relaxed text-slate-300">
          <div className="mb-1 flex items-center justify-between font-bold text-amber-300">
            <span>{isIOS ? 'Встановлення на iPhone / iPad' : 'Встановлення на Android (Chrome)'}</span>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Закрити інструкцію"
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {isIOS ? (
            <p>
              1. Натисніть <strong>Поділитися</strong> у нижній панелі Safari.
              <br />
              2. Оберіть <strong>«На екран Додому»</strong> (Add to Home Screen).
            </p>
          ) : (
            <p>
              1. Відкрийте посилання на гру в окремій вкладці <strong>Chrome</strong> на телефоні.
              <br />
              2. Натисніть меню <strong>⋮</strong> (три крапки) → <strong>«Додати на головний екран»</strong> або <strong>«Встановити застосунок»</strong>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
