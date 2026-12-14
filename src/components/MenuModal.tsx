import { useState } from 'react';
import { Download, FileArchive, RotateCcw, Save, Volume2, X } from 'lucide-react';
import { SCENES } from '../data/scenes';
import { SaveManager } from '../engine/SaveManager';
import { AudioSettings, SaveGameData } from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface MenuModalProps {
  settings: AudioSettings;
  onUpdateSettings: (next: AudioSettings) => void;
  onSaveToSlot: (slotId: string, label: string) => void;
  onLoadFromSlot: (data: SaveGameData) => void;
  onRestart: () => void;
  onClose: () => void;
}

export function MenuModal({
  settings,
  onUpdateSettings,
  onSaveToSlot,
  onLoadFromSlot,
  onRestart,
  onClose,
}: MenuModalProps) {
  const [slots, setSlots] = useState(() => SaveManager.listSlots());
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const handleSave = (slotId: string, label: string) => {
    onSaveToSlot(slotId, label);
    setSlots(SaveManager.listSlots());
  };

  const handleDownloadZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    setZipError(null);
    try {
      const res = await fetch(`/api/export-zip?t=${Date.now()}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const buf = await res.arrayBuffer();
      const bytes = new Uint8Array(buf);
      if (bytes.length < 100 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
        throw new Error('Сервер повернув не ZIP-архів (перезавантажте сторінку й спробуйте ще раз).');
      }
      const blob = new Blob([bytes], { type: 'application/zip' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'Blackout-Quest.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
    } catch (err: unknown) {
      setZipError(err instanceof Error ? err.message : 'Не вдалося завантажити архів');
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#11192c] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="font-display text-xl font-bold text-white">Меню та збереження</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save slots */}
        <div className="mt-4 space-y-2">
          <div className="text-xs font-semibold text-slate-400">Слоти збереження</div>
          {slots.map((slot) => {
            const sceneTitle = slot.data
              ? SCENES[slot.data.sceneId]?.title ?? slot.data.sceneId
              : 'Порожній слот';
            const savedAt = slot.data
              ? new Date(slot.data.savedAt).toLocaleString('uk-UA', {
                  hour: '2-digit',
                  minute: '2-digit',
                  day: '2-digit',
                  month: '2-digit',
                })
              : '—';

            return (
              <div
                key={slot.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/75 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">{slot.defaultLabel}</div>
                  <div className="text-xs text-slate-400">
                    {sceneTitle} · <span className="font-mono-num">{savedAt}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {slot.id !== 'autosave' && (
                    <button
                      type="button"
                      onClick={() => handleSave(slot.id, slot.defaultLabel)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap"
                    >
                      <Save className="h-3.5 w-3.5 text-amber-400" />
                      Зберегти
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!slot.data}
                    onClick={() => slot.data && onLoadFromSlot(slot.data)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Завантажити
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Audio settings */}
        <div className="mt-5 space-y-3 border-t border-slate-800 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Volume2 className="h-4 w-4 text-amber-400" />
              Звук та українська озвучка
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, musicEnabled: !settings.musicEnabled })
                }
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  settings.musicEnabled
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {settings.musicEnabled ? 'Музика: Увімк' : 'Музика: Вимк'}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, muted: !settings.muted })}
                className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                  settings.muted
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {settings.muted ? 'Звук вимкнено' : 'Звук увімкнено'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block text-xs text-slate-400">
              Голоси ({Math.round(settings.voiceVol * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.voiceVol}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, voiceVol: Number(e.target.value) })
                }
                className="mt-1 w-full accent-amber-400"
              />
            </label>
            <label className="block text-xs text-slate-400">
              Музика ({Math.round(settings.musicVol * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVol}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, musicVol: Number(e.target.value) })
                }
                className="mt-1 w-full accent-amber-400"
              />
            </label>
            <label className="block text-xs text-slate-400">
              Ефекти ({Math.round(settings.sfxVol * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.sfxVol}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, sfxVol: Number(e.target.value) })
                }
                className="mt-1 w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-400">Розмір субтитрів</span>
            <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, subtitleSize: sz })}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    settings.subtitleSize === sz
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {sz === 'sm' ? 'Малий' : sz === 'md' ? 'Середній' : 'Великий'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Phone install / PWA + Project ZIP */}
        <div className="mt-5 space-y-2.5 border-t border-slate-800 pt-4">
          <PWAInstallButton variant="panel" />

          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileArchive className="h-4 w-4 text-amber-400" />
                <div>
                  <div className="text-xs font-bold text-white">Архів коду для GitHub і збірки APK</div>
                  <div className="text-[11px] text-slate-400">
                    Усередині вже є сценарій автозбірки Android APK для вашого GitHub.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={downloadingZip}
                onClick={() => void handleDownloadZip()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingZip ? 'Пакуємо...' : 'Скачати ZIP'}
              </button>
            </div>
            {zipError && (
              <p className="mt-2 text-xs text-rose-300">{zipError}</p>
            )}
          </div>
        </div>

        {/* Safe restart */}
        <div className="mt-4 border-t border-slate-800 pt-4">
          {!confirmRestart ? (
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Почати гру спочатку
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/50 bg-rose-950/40 p-3">
              <span className="text-xs text-rose-100">
                Скинути поточний прогрес? Ручні слоти збережень залишаться.
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRestart(false)}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200"
                >
                  Скасувати
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Так, почати з нуля
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
