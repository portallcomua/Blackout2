import { AudioSettings, HeroId, SaveGameData } from '../types/game';

export const SAVE_SCHEMA_VERSION = 2;
const STORAGE_PREFIX = 'blackout_quest_v2_';
const LEGACY_KEY = 'blackout25_save';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicVol: 0.35,
  voiceVol: 0.95,
  sfxVol: 0.75,
  musicEnabled: true,
  muted: false,
  subtitleSize: 'md',
};

export function createInitialSave(slotId = 'autosave', label = 'Автозбереження'): SaveGameData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    slotId,
    label,
    savedAt: new Date().toISOString(),
    act: 1,
    sceneId: 'yard',
    activeHero: 'vynnyk',
    heroPositions: {
      vynnyk: { x: 540, y: 560, facing: 'right' },
      zelia: { x: 470, y: 580, facing: 'right' },
      villain: { x: 640, y: 590, facing: 'left' },
      galya: { x: 410, y: 540, facing: 'right' },
    },
    inventory: [],
    questFlags: {},
    failCount: 0,
    unlockedFails: [],
    storyLine: 'Світло зникло по всьому містечку. Потрібно дізнатися, хто поцупив чарівний чайник Баби Галі!',
    storySpeaker: 'narrator',
    flashlightOn: false,
    settings: { ...DEFAULT_AUDIO_SETTINGS },
  };
}

export class SaveManager {
  static readonly SLOTS = [
    { id: 'autosave', defaultLabel: 'Автозбереження' },
    { id: 'slot_1', defaultLabel: 'Слот 1' },
    { id: 'slot_2', defaultLabel: 'Слот 2' },
    { id: 'slot_3', defaultLabel: 'Слот 3' },
  ];

  static migrate(raw: unknown, fallbackSlotId: string): SaveGameData {
    const base = createInitialSave(fallbackSlotId);
    if (!raw || typeof raw !== 'object') return base;
    const obj = raw as Record<string, unknown>;

    // Migrate legacy v1.0.9 save if detected
    if (!obj.schemaVersion && typeof obj.loc === 'string') {
      const legacyHero = (['vynnyk', 'zelia', 'villain', 'galya'].includes(String(obj.hero))
        ? obj.hero
        : 'vynnyk') as HeroId;
      const legacyItems = Array.isArray(obj.items) ? (obj.items as string[]) : [];
      const mappedItems = legacyItems.map((i) => {
        if (i === 'bolt') return 'nut';
        if (i === 'torch') return 'flashlight_body';
        if (i === 'map') return 'secret_plan';
        if (i === 'battery') return 'batteries';
        return i;
      });
      return {
        ...base,
        activeHero: legacyHero,
        sceneId: obj.loc === 'shed' ? 'shed' : 'yard',
        inventory: mappedItems,
        questFlags: {
          ...(obj.loc === 'shed' ? { shed_unlocked: true } : {}),
        },
        storyLine: typeof obj.story === 'string' ? obj.story : base.storyLine,
      };
    }

    return {
      ...base,
      ...(obj as Partial<SaveGameData>),
      schemaVersion: SAVE_SCHEMA_VERSION,
      heroPositions: {
        ...base.heroPositions,
        ...((obj.heroPositions as SaveGameData['heroPositions']) || {}),
      },
      questFlags: {
        ...base.questFlags,
        ...((obj.questFlags as Record<string, boolean>) || {}),
      },
      inventory: Array.isArray(obj.inventory) ? (obj.inventory as string[]) : base.inventory,
      unlockedFails: Array.isArray(obj.unlockedFails)
        ? (obj.unlockedFails as string[])
        : base.unlockedFails,
      settings: {
        ...DEFAULT_AUDIO_SETTINGS,
        ...((obj.settings as Partial<AudioSettings>) || {}),
      },
    };
  }

  static save(slotId: string, data: SaveGameData, label?: string): SaveGameData {
    const payload: SaveGameData = {
      ...data,
      schemaVersion: SAVE_SCHEMA_VERSION,
      slotId,
      label: label ?? data.label ?? slotId,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${slotId}`, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
    return payload;
  }

  static load(slotId: string): SaveGameData | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${slotId}`);
      if (raw) {
        return SaveManager.migrate(JSON.parse(raw), slotId);
      }
      if (slotId === 'autosave') {
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy) {
          return SaveManager.migrate(JSON.parse(legacy), 'autosave');
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  static listSlots(): Array<{ id: string; defaultLabel: string; data: SaveGameData | null }> {
    return SaveManager.SLOTS.map((slot) => ({
      ...slot,
      data: SaveManager.load(slot.id),
    }));
  }

  static clearAutosave(): void {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}autosave`);
    } catch {
      // Ignore
    }
  }
}
