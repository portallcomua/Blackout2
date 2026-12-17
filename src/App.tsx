import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Combine,
  Eye,
  Flashlight,
  Footprints,
  Hand,
  HelpCircle,
  Menu,
  MessageSquare,
  Music,
  Search,
  SkipForward,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActFinaleModal } from './components/ActFinaleModal';
import { DialogueModal } from './components/DialogueModal';
import { FailModal } from './components/FailModal';
import { HeroModal } from './components/HeroModal';
import { ItemIcon } from './components/ItemIcon';
import { JournalModal } from './components/JournalModal';
import { MenuModal } from './components/MenuModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PhasePuzzleModal } from './components/PhasePuzzleModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { CHARACTERS, NPC_PORTRAITS } from './data/characters';
import { DIALOGUES, FAIL_EVENTS, OPENING_CUTSCENE } from './data/dialogues';
import { ITEM_COMBINATIONS, ITEMS } from './data/items';
import { SCENES } from './data/scenes';
import { AudioManager } from './engine/AudioManager';
import { resolveInteraction } from './engine/InteractionSystem';
import { InventorySystem } from './engine/InventorySystem';
import { findPath, isWalkable } from './engine/Navigation';
import { QuestState } from './engine/QuestState';
import { createInitialSave, SaveManager } from './engine/SaveManager';
import { SceneManager } from './engine/SceneManager';
import {
  ActorRuntime,
  AudioSettings,
  DialogueChoice,
  DialogueNode,
  FailEvent,
  HeroId,
  Point2D,
  SaveGameData,
  SpeakerId,
  VerbMode,
} from './types/game';

declare global {
  interface Window {
    handleAndroidBack?: () => void;
    Android?: { closeApp?: () => void };
  }
}

export default function App() {
  const initialSave = useMemo(() => SaveManager.load('autosave') ?? createInitialSave(), []);

  const [gameState, setGameState] = useState<SaveGameData>(initialSave);
  const [verb, setVerb] = useState<VerbMode>('walk');
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [combineMode, setCombineMode] = useState(false);
  const [inspectItemId, setInspectItemId] = useState<string | null>(null);

  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [showAllHotspots, setShowAllHotspots] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  const [activeDialogue, setActiveDialogue] = useState<{
    treeId: string;
    node: DialogueNode;
  } | null>(null);
  const [activeFail, setActiveFail] = useState<FailEvent | null>(null);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showHintBox, setShowHintBox] = useState(false);
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [showPhasePuzzle, setShowPhasePuzzle] = useState(false);
  const [finaleMode, setFinaleMode] = useState<'act1' | 'full_game' | null>(null);
  const [screenShake, setScreenShake] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<{ text: string; speakerId: string } | null>(null);
  const [cutsceneIdx, setCutsceneIdx] = useState<number | null>(
    initialSave.questFlags.intro_seen ? null : 0
  );
  const [toastText, setToastText] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  if (!sceneManagerRef.current) {
    sceneManagerRef.current = new SceneManager();
  }

  const inventorySystem = useMemo(
    () => new InventorySystem(ITEMS, ITEM_COMBINATIONS),
    []
  );
  const audioRef = useRef<AudioManager | null>(null);
  if (!audioRef.current) {
    audioRef.current = new AudioManager(initialSave.settings);
  }

  // Runtime actor positions & walk paths
  const actorsRef = useRef<Record<HeroId, ActorRuntime>>({
    vynnyk: {
      id: 'vynnyk',
      x: initialSave.heroPositions.vynnyk.x,
      y: initialSave.heroPositions.vynnyk.y,
      facing: initialSave.heroPositions.vynnyk.facing,
      anim: 'idle',
      animTimer: 0,
      path: [],
    },
    zelia: {
      id: 'zelia',
      x: initialSave.heroPositions.zelia.x,
      y: initialSave.heroPositions.zelia.y,
      facing: initialSave.heroPositions.zelia.facing,
      anim: 'idle',
      animTimer: 0,
      path: [],
    },
    villain: {
      id: 'villain',
      x: initialSave.heroPositions.villain.x,
      y: initialSave.heroPositions.villain.y,
      facing: initialSave.heroPositions.villain.facing,
      anim: 'idle',
      animTimer: 0,
      path: [],
    },
    galya: {
      id: 'galya',
      x: 355,
      y: 525,
      facing: 'right',
      anim: 'idle',
      animTimer: 0,
      path: [],
    },
  });

  const clickMarkerRef = useRef<{ pt: Point2D; startedAt: number } | null>(null);
  const gameRef = useRef(gameState);
  gameRef.current = gameState;

  const hoverRef = useRef(hoveredHotspotId);
  hoverRef.current = hoveredHotspotId;

  const showHotspotsRef = useRef(showAllHotspots);
  showHotspotsRef.current = showAllHotspots;

  const voiceActiveRef = useRef(isVoicePlaying);
  voiceActiveRef.current = isVoicePlaying;

  const speechBubbleRef = useRef(speechBubble);
  speechBubbleRef.current = speechBubble;

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
  }, []);

  const triggerStageShake = useCallback(() => {
    setScreenShake(true);
    window.setTimeout(() => setScreenShake(false), 460);
  }, []);

  useEffect(() => {
    if (!toastText) return;
    const t = window.setTimeout(() => setToastText(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastText]);

  useEffect(() => {
    if (!speechBubble) return;
    const t = window.setTimeout(() => setSpeechBubble(null), 3500);
    return () => window.clearTimeout(t);
  }, [speechBubble]);

  // Persist helper
  const commitSave = useCallback((next: SaveGameData) => {
    const positions = actorsRef.current;
    const synced: SaveGameData = {
      ...next,
      heroPositions: {
        vynnyk: { x: positions.vynnyk.x, y: positions.vynnyk.y, facing: positions.vynnyk.facing },
        zelia: { x: positions.zelia.x, y: positions.zelia.y, facing: positions.zelia.facing },
        villain: {
          x: positions.villain.x,
          y: positions.villain.y,
          facing: positions.villain.facing,
        },
        galya: { x: positions.galya.x, y: positions.galya.y, facing: positions.galya.facing },
      },
    };
    SaveManager.save('autosave', synced);
  }, []);

  // Speak + story banner + floating comic bubble helper
  const sayLine = useCallback((text: string, speaker: SpeakerId) => {
    setGameState((prev) => {
      const updated = { ...prev, storyLine: text, storySpeaker: speaker };
      SaveManager.save('autosave', updated);
      return updated;
    });
    setSpeechBubble({ text, speakerId: speaker });
    audioRef.current?.speak(text, speaker);
  }, []);

  // Wire audio talking listener & ambient music
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.setTalkingListener((speaking) => {
      setIsVoicePlaying(speaking);
    });

    const scene = SCENES[gameState.sceneId];
    if (scene) {
      audio.startAmbientMusic(scene.ambientKind);
    }
    return () => {
      audio.stopAmbientMusic();
    };
  }, [gameState.sceneId]);

  // Lifecycle pause/autosave & Android back button integration
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        audioRef.current?.stopVoice();
        commitSave(gameRef.current);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    window.handleAndroidBack = () => {
      if (activeDialogue) {
        setActiveDialogue(null);
        audioRef.current?.stopVoice();
        return;
      }
      if (activeFail) {
        setActiveFail(null);
        return;
      }
      if (showHeroModal) {
        setShowHeroModal(false);
        return;
      }
      if (showMenuModal) {
        setShowMenuModal(false);
        return;
      }
      if (showJournalModal) {
        setShowJournalModal(false);
        return;
      }
      if (showPhasePuzzle) {
        setShowPhasePuzzle(false);
        return;
      }
      if (showHintBox) {
        setShowHintBox(false);
        return;
      }
      if (finaleMode) {
        setFinaleMode(null);
        return;
      }
      setShowMenuModal(true);
    };

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    activeDialogue,
    activeFail,
    showHeroModal,
    showMenuModal,
    showJournalModal,
    showPhasePuzzle,
    showHintBox,
    finaleMode,
    commitSave,
  ]);

  // Preload all scene backdrops and portraits
  useEffect(() => {
    const sm = sceneManagerRef.current;
    if (!sm) return;
    Object.values(SCENES).forEach((s) => sm.preload(s.backdropUrl));
    Object.values(CHARACTERS).forEach((c) => sm.preload(c.portraitUrl));
    Object.values(NPC_PORTRAITS).forEach((url) => sm.preload(url));
  }, []);

  // Main 60fps Canvas Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let stepSoundCooldown = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      stepSoundCooldown = Math.max(0, stepSoundCooldown - dt);

      const g = gameRef.current;
      const scene = SCENES[g.sceneId] ?? SCENES.yard;
      const actor = actorsRef.current[g.activeHero];

      // Update active hero movement along path
      if (actor) {
        if (actor.animTimer > 0) {
          actor.animTimer -= dt;
          if (actor.animTimer <= 0 && actor.anim !== 'walk' && actor.anim !== 'fail_ko') {
            actor.anim = 'idle';
          }
        }

        if (actor.path.length > 0) {
          const target = actor.path[0];
          const dx = target.x - actor.x;
          const dy = target.y - actor.y;
          const dist = Math.hypot(dx, dy);
          const speed = 235;

          if (dist < 8) {
            actor.x = target.x;
            actor.y = target.y;
            actor.path.shift();
            if (actor.path.length === 0) {
              actor.anim = 'idle';
              const cb = actor.onArrive;
              actor.onArrive = undefined;
              cb?.();
            }
          } else {
            actor.anim = 'walk';
            actor.facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'back' : 'front';
            const step = Math.min(dist, speed * dt);
            actor.x += (dx / dist) * step;
            actor.y += (dy / dist) * step;

            if (stepSoundCooldown <= 0) {
              audioRef.current?.playSfx('step');
              stepSoundCooldown = 0.28;
            }
          }
        }
      }

      // Render actors visible in current scene (Active hero + Galya NPC in Yard, or all 4 heroes in Festive Epilogue)
      const renderActors: ActorRuntime[] = [actor];
      if (scene.id === 'yard' && g.activeHero !== 'galya') {
        renderActors.push({
          ...actorsRef.current.galya,
          x: 355,
          y: 525,
          facing: 'right',
        });
      }
      if (scene.id === 'yard_festive') {
        const epilogueSpots: Array<{ id: HeroId; x: number; y: number; facing: 'left' | 'right' }> = [
          { id: 'galya', x: 515, y: 555, facing: 'right' },
          { id: 'vynnyk', x: 775, y: 555, facing: 'left' },
          { id: 'zelia', x: 885, y: 575, facing: 'left' },
          { id: 'villain', x: 1005, y: 585, facing: 'left' },
        ];
        epilogueSpots.forEach((spot) => {
          if (g.activeHero !== spot.id) {
            renderActors.push({
              ...actorsRef.current[spot.id],
              x: spot.x,
              y: spot.y,
              facing: spot.facing,
              anim: 'idle',
            });
          }
        });
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx && sceneManagerRef.current) {
        sceneManagerRef.current.renderScene({
          ctx,
          scene,
          actors: renderActors,
          activeHeroId: g.activeHero,
          characterDefs: CHARACTERS,
          flags: g.questFlags,
          inventory: g.inventory,
          hoveredHotspotId: hoverRef.current,
          showAllHotspots: showHotspotsRef.current,
          flashlightOn: g.flashlightOn && g.inventory.includes('working_flashlight'),
          isVoiceActive: voiceActiveRef.current,
          speechBubble: speechBubbleRef.current,
          timeSec: now / 1000,
          clickMarker: clickMarkerRef.current,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Dialogue opener helper
  const openDialogue = useCallback((treeId: string, nodeId = 'start') => {
    const tree = DIALOGUES[treeId];
    const node = tree?.[nodeId];
    if (!node) return;
    setSpeechBubble(null);
    setActiveDialogue({ treeId, node });
    audioRef.current?.speak(node.text, node.speaker);

    if (node.setFlags?.length || node.giveItem) {
      setGameState((prev) => {
        const nextFlags = { ...prev.questFlags };
        node.setFlags?.forEach((f) => {
          nextFlags[f] = true;
        });
        const nextInv =
          node.giveItem && !prev.inventory.includes(node.giveItem)
            ? [...prev.inventory, node.giveItem]
            : prev.inventory;
        const updated = { ...prev, questFlags: nextFlags, inventory: nextInv };
        SaveManager.save('autosave', updated);
        return updated;
      });
    }
  }, []);

  const triggerFail = useCallback(
    (failId: string) => {
      const fail = FAIL_EVENTS[failId];
      if (!fail) return;
      setSpeechBubble(null);
      triggerStageShake();
      const actor = actorsRef.current[gameRef.current.activeHero];
      if (actor) {
        actor.anim = 'fail_ko';
        actor.animTimer = 4;
        actor.path = [];
      }

      if (fail.bonusItem) {
        const bonusDef = inventorySystem.getItem(fail.bonusItem);
        if (bonusDef) showToast(`Отримано попри провал: ${bonusDef.name}`);
      }

      setGameState((prev) => {
        const nextFlags = { ...prev.questFlags };
        if (fail.bonusFlag) nextFlags[fail.bonusFlag] = true;
        if (fail.id === 'fail_tower_red_button') nextFlags.manhole_unlocked = true;
        const nextInv =
          fail.bonusItem && !prev.inventory.includes(fail.bonusItem)
            ? [...prev.inventory, fail.bonusItem]
            : prev.inventory;
        const unlockedFails = prev.unlockedFails.includes(fail.id)
          ? prev.unlockedFails
          : [...prev.unlockedFails, fail.id];
        const updated: SaveGameData = {
          ...prev,
          failCount: prev.failCount + 1,
          unlockedFails,
          questFlags: nextFlags,
          inventory: nextInv,
          storyLine: fail.narratorLine,
          storySpeaker: 'narrator',
        };
        SaveManager.save('autosave', updated);
        return updated;
      });

      setActiveFail(fail);
      audioRef.current?.speak(fail.narratorLine, 'narrator');
    },
    [inventorySystem, showToast, triggerStageShake]
  );

  // Apply InteractionResult
  const executeHotspotAction = useCallback(
    (hotspotId: string) => {
      const g = gameRef.current;
      const result = resolveInteraction({
        sceneId: g.sceneId,
        hotspotId,
        verb,
        selectedItem,
        activeHero: g.activeHero,
        flags: g.questFlags,
        inventory: g.inventory,
        flashlightOn: g.flashlightOn && g.inventory.includes('working_flashlight'),
      });

      if (result.sfx) {
        audioRef.current?.playSfx(result.sfx);
      }

      if (result.heroAnim) {
        const actor = actorsRef.current[g.activeHero];
        if (actor) {
          actor.anim = result.heroAnim;
          actor.animTimer = 1.2;
        }
      }

      if (result.spawnMusicNotes) {
        const actor = actorsRef.current[g.activeHero];
        if (actor) {
          sceneManagerRef.current?.spawnMusicNotes(actor.x, actor.y);
        }
      }

      if (result.screenShake) {
        triggerStageShake();
      }

      if (result.failId) {
        setSelectedItem(null);
        triggerFail(result.failId);
        return;
      }

      if (result.transitionScene) {
        const target = SCENES[result.transitionScene.sceneId];
        if (target) {
          const spawn = result.transitionScene.spawn ?? target.defaultSpawn;
          const actor = actorsRef.current[g.activeHero];
          if (actor) {
            actor.x = spawn.x;
            actor.y = spawn.y;
            actor.path = [];
            actor.anim = 'idle';
          }
          setSpeechBubble(null);
          const nextLine = result.line ?? target.enterStory;
          const nextSpeaker = result.speaker ?? 'narrator';
          setGameState((prev) => {
            const nextFlags = { ...prev.questFlags };
            result.setFlags?.forEach((f) => {
              nextFlags[f] = true;
            });
            const updated: SaveGameData = {
              ...prev,
              act: target.act,
              sceneId: target.id,
              questFlags: nextFlags,
              storyLine: nextLine,
              storySpeaker: nextSpeaker,
            };
            commitSave(updated);
            return updated;
          });
          audioRef.current?.speak(nextLine, nextSpeaker);
        }
        return;
      }

      // Mutate inventory & flags
      setGameState((prev) => {
        const nextFlags = { ...prev.questFlags };
        result.setFlags?.forEach((f) => {
          nextFlags[f] = true;
        });

        let nextInv = [...prev.inventory];
        if (result.removeItem) {
          nextInv = nextInv.filter((i) => i !== result.removeItem);
        }
        if (result.giveItem && !nextInv.includes(result.giveItem)) {
          nextInv.push(result.giveItem);
          const itemDef = inventorySystem.getItem(result.giveItem);
          if (itemDef) showToast(`Отримано: ${itemDef.name}`);
        }
        if (result.setFlags?.includes('also_give_duct_tape') && !nextInv.includes('duct_tape')) {
          nextInv.push('duct_tape');
        }

        const updated: SaveGameData = {
          ...prev,
          questFlags: nextFlags,
          inventory: nextInv,
          storyLine: result.line ?? prev.storyLine,
          storySpeaker: result.speaker ?? prev.storySpeaker,
        };
        commitSave(updated);
        return updated;
      });

      if (result.removeItem) {
        setSelectedItem(null);
      }

      if (result.openPhasePuzzle) {
        setShowPhasePuzzle(true);
        return;
      }

      if (result.openFullEpilogue) {
        setFinaleMode('full_game');
        return;
      }

      if (result.triggerFinale) {
        setFinaleMode('act1');
      }

      if (result.dialogueId) {
        openDialogue(result.dialogueId, 'start');
        return;
      }

      if (result.line) {
        setSpeechBubble({
          text: result.line,
          speakerId: result.speaker ?? g.activeHero,
        });
        audioRef.current?.speak(result.line, result.speaker ?? g.activeHero);
      }
    },
    [verb, selectedItem, inventorySystem, openDialogue, triggerFail, triggerStageShake, commitSave, showToast]
  );

  // Convert pointer coordinates to 1280x720 stage coords
  const toStageCoords = (clientX: number, clientY: number): Point2D | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 1280,
      y: ((clientY - rect.top) / rect.height) * 720,
    };
  };

  const findHotspotAt = useCallback(
    (pt: Point2D) => {
      const scene = SCENES[gameState.sceneId];
      if (!scene) return null;
      return (
        scene.hotspots.find((hs) => {
          const visible = QuestState.matches(
            hs.visibleWhen,
            gameState.questFlags,
            gameState.inventory,
            gameState.activeHero
          );
          if (!visible) return false;
          return (
            pt.x >= hs.bounds.x &&
            pt.x <= hs.bounds.x + hs.bounds.w &&
            pt.y >= hs.bounds.y &&
            pt.y <= hs.bounds.y + hs.bounds.h
          );
        }) ?? null
      );
    },
    [gameState.sceneId, gameState.questFlags, gameState.inventory, gameState.activeHero]
  );

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toStageCoords(e.clientX, e.clientY);
    if (!pt) return;
    const hs = findHotspotAt(pt);
    setHoveredHotspotId(hs?.id ?? null);
  };

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (cutsceneIdx !== null || activeDialogue || activeFail) return;
    const pt = toStageCoords(e.clientX, e.clientY);
    if (!pt) return;

    const scene = SCENES[gameState.sceneId];
    const actor = actorsRef.current[gameState.activeHero];
    if (!scene || !actor) return;

    const hs = findHotspotAt(pt);
    if (hs) {
      audioRef.current?.playSfx('click');
      const distToSpot = Math.hypot(actor.x - hs.walkTo.x, actor.y - hs.walkTo.y);
      if (distToSpot < 55) {
        if (hs.facing) actor.facing = hs.facing;
        executeHotspotAction(hs.id);
      } else {
        const path = findPath({ x: actor.x, y: actor.y }, hs.walkTo, scene);
        actor.path = path;
        actor.onArrive = () => {
          if (hs.facing) actor.facing = hs.facing;
          executeHotspotAction(hs.id);
        };
      }
      return;
    }

    // Clicked on stage ground -> walk there avoiding obstacles
    clickMarkerRef.current = { pt, startedAt: performance.now() / 1000 };
    if (!isWalkable(pt, scene) && verb !== 'walk') {
      sayLine('Спочатку обери активний об’єкт або торкнися стежки, щоб підійти ближче.', 'narrator');
      return;
    }
    actor.onArrive = undefined;
    actor.path = findPath({ x: actor.x, y: actor.y }, pt, scene);
  };

  // Dialogue choice selection
  const handleSelectChoice = (choice: DialogueChoice) => {
    if (!activeDialogue) return;
    audioRef.current?.playSfx('click');

    if (choice.triggerFailId) {
      setActiveDialogue(null);
      triggerFail(choice.triggerFailId);
      return;
    }

    if (choice.id === 'liuda_vynnyk_sing' || choice.id === 'pigeon_vynnyk_sing') {
      const actor = actorsRef.current[gameRef.current.activeHero];
      if (actor) sceneManagerRef.current?.spawnMusicNotes(actor.x, actor.y);
    }

    if (choice.giveItem) {
      const itemDef = inventorySystem.getItem(choice.giveItem);
      if (itemDef) showToast(`Отримано: ${itemDef.name}`);
    }

    setGameState((prev) => {
      const nextFlags = { ...prev.questFlags };
      choice.setFlags?.forEach((f) => {
        nextFlags[f] = true;
      });
      let nextInv = [...prev.inventory];
      if (choice.removeItem) {
        nextInv = nextInv.filter((i) => i !== choice.removeItem);
      }
      if (choice.giveItem && !nextInv.includes(choice.giveItem)) {
        nextInv.push(choice.giveItem);
      }
      const updated = { ...prev, questFlags: nextFlags, inventory: nextInv };
      commitSave(updated);
      return updated;
    });

    if (choice.setFlags?.includes('open_finale_modal')) {
      setActiveDialogue(null);
      audioRef.current?.stopVoice();
      setFinaleMode('act1');
      return;
    }

    if (choice.setFlags?.includes('open_full_epilogue')) {
      setActiveDialogue(null);
      audioRef.current?.stopVoice();
      setFinaleMode('full_game');
      return;
    }

    if (choice.nextNodeId) {
      openDialogue(activeDialogue.treeId, choice.nextNodeId);
    } else {
      setActiveDialogue(null);
      audioRef.current?.stopVoice();
    }
  };

  const handleAdvanceDialogue = () => {
    if (!activeDialogue) return;
    const nextId = activeDialogue.node.nextNodeId;
    if (nextId) {
      openDialogue(activeDialogue.treeId, nextId);
    } else {
      setActiveDialogue(null);
      audioRef.current?.stopVoice();
    }
  };

  // Inventory interaction & combination
  const handleInventoryClick = (itemId: string) => {
    audioRef.current?.playSfx('click');

    if (combineMode && selectedItem) {
      const res = inventorySystem.tryCombine(selectedItem, itemId, gameState.activeHero);
      setCombineMode(false);
      setSelectedItem(null);

      if (res.success && res.resultItem) {
        audioRef.current?.playSfx('combine');
        setGameState((prev) => {
          const nextInv = prev.inventory.filter((i) => i !== selectedItem && i !== itemId);
          nextInv.push(res.resultItem!);
          const nextFlags = { ...prev.questFlags };
          if (res.grantFlag) nextFlags[res.grantFlag] = true;
          const updated: SaveGameData = {
            ...prev,
            inventory: nextInv,
            questFlags: nextFlags,
            flashlightOn:
              res.resultItem === 'working_flashlight' ? true : prev.flashlightOn,
            storyLine: res.message,
            storySpeaker: res.speaker,
          };
          commitSave(updated);
          return updated;
        });
        const crafted = inventorySystem.getItem(res.resultItem);
        if (crafted) showToast(`Змайстровано: ${crafted.name}`);
        audioRef.current?.speak(res.message, res.speaker);
      } else {
        sayLine(res.message, res.speaker);
      }
      return;
    }

    if (selectedItem === itemId) {
      setSelectedItem(null);
      setInspectItemId(null);
    } else {
      setSelectedItem(itemId);
      setInspectItemId(itemId);
      setVerb('use');
    }
  };

  const handleSwitchHero = (heroId: HeroId) => {
    if (heroId === gameState.activeHero) {
      setShowHeroModal(false);
      return;
    }
    const prevPos = actorsRef.current[gameState.activeHero];
    const nextActor = actorsRef.current[heroId];
    if (prevPos && nextActor) {
      nextActor.x = prevPos.x;
      nextActor.y = prevPos.y;
      nextActor.facing = prevPos.facing;
      nextActor.anim = 'idle';
      nextActor.path = [];
    }

    setGameState((prev) => {
      const line = `${CHARACTERS[heroId].name}: «Тепер моя черга розібратися з цим блекаутом!»`;
      const updated: SaveGameData = {
        ...prev,
        activeHero: heroId,
        storyLine: line,
        storySpeaker: heroId,
      };
      commitSave(updated);
      return updated;
    });

    setShowHeroModal(false);
    audioRef.current?.playSfx('click');
    audioRef.current?.speak(
      `${CHARACTERS[heroId].name} вступає в дію!`,
      heroId
    );
  };

  const handleUpdateAudioSettings = (next: AudioSettings) => {
    audioRef.current?.updateSettings(next);
    setGameState((prev) => {
      const updated = { ...prev, settings: next };
      commitSave(updated);
      return updated;
    });
  };

  const handleLoadSave = (loaded: SaveGameData) => {
    Object.entries(loaded.heroPositions).forEach(([id, pos]) => {
      const actor = actorsRef.current[id as HeroId];
      if (actor) {
        actor.x = pos.x;
        actor.y = pos.y;
        actor.facing = pos.facing;
        actor.path = [];
        actor.anim = 'idle';
      }
    });
    audioRef.current?.updateSettings(loaded.settings);
    setGameState(loaded);
    setActiveDialogue(null);
    setActiveFail(null);
    setCutsceneIdx(loaded.questFlags.intro_seen ? null : 0);
    setShowMenuModal(false);
    showToast(`Завантажено: ${loaded.label}`);
  };

  const handleRestart = () => {
    SaveManager.clearAutosave();
    const fresh = createInitialSave();
    handleLoadSave(fresh);
    setSelectedItem(null);
    setCombineMode(false);
    setInspectItemId(null);
    setCutsceneIdx(0);
    showToast('Пригода почалася спочатку');
  };

  const finishCutscene = () => {
    setCutsceneIdx(null);
    audioRef.current?.stopVoice();
    setGameState((prev) => {
      const updated: SaveGameData = {
        ...prev,
        questFlags: { ...prev.questFlags, intro_seen: true },
      };
      commitSave(updated);
      return updated;
    });
  };

  const advanceCutscene = () => {
    if (cutsceneIdx === null) return;
    const nextIdx = cutsceneIdx + 1;
    if (nextIdx >= OPENING_CUTSCENE.length) {
      finishCutscene();
      return;
    }
    const step = OPENING_CUTSCENE[nextIdx];
    setCutsceneIdx(nextIdx);
    if (step.sfx) audioRef.current?.playSfx(step.sfx);
    sayLine(step.text, step.speaker);
  };

  const activeScene = SCENES[gameState.sceneId] ?? SCENES.yard;
  const activeHeroDef = CHARACTERS[gameState.activeHero];
  const currentObjective = QuestState.getCurrentObjective(
    gameState.questFlags,
    gameState.inventory,
    gameState.sceneId
  );
  const hintData = QuestState.getSmartHint(
    gameState.questFlags,
    gameState.inventory,
    gameState.sceneId
  );

  const availableChoices = useMemo(() => {
    if (!activeDialogue?.node.choices) return [];
    return activeDialogue.node.choices.filter((c) =>
      QuestState.matches(
        c.condition,
        gameState.questFlags,
        gameState.inventory,
        gameState.activeHero
      )
    );
  }, [activeDialogue, gameState.questFlags, gameState.inventory, gameState.activeHero]);

  const subtitleClass =
    gameState.settings.subtitleSize === 'lg'
      ? 'text-sm sm:text-base'
      : gameState.settings.subtitleSize === 'sm'
        ? 'text-xs'
        : 'text-xs sm:text-sm';

  const currentCutscene = cutsceneIdx !== null ? OPENING_CUTSCENE[cutsceneIdx] : null;
  const inspectedItem = inspectItemId ? inventorySystem.getItem(inspectItemId) : null;

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#090e1a] text-slate-100">
      {/* 3-Zone Clean Top Bar */}
      <header className="flex h-13 shrink-0 items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0d1424] px-3 sm:px-5">
        <div className="font-display text-base font-extrabold tracking-tight text-amber-400 whitespace-nowrap shrink-0 sm:text-lg">
          Blackout Quest
        </div>

        <div className="hidden min-w-0 items-center gap-2 text-xs text-slate-300 md:flex">
          <span className="font-semibold text-white truncate">{activeScene.title}</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="truncate text-slate-400">{currentObjective}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={() => setShowHeroModal(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/90 px-2.5 text-xs font-semibold text-white hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <img
              src={activeHeroDef.portraitUrl}
              alt={activeHeroDef.name}
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded object-cover"
            />
            <span className="hidden sm:inline">{activeHeroDef.name}</span>
            <Users className="h-3.5 w-3.5 text-amber-400" />
          </button>

          <button
            type="button"
            onClick={() =>
              handleUpdateAudioSettings({
                ...gameState.settings,
                musicEnabled: !gameState.settings.musicEnabled,
              })
            }
            title={gameState.settings.musicEnabled ? 'Вимкнути фонову музику' : 'Увімкнути фонову музику'}
            aria-label={gameState.settings.musicEnabled ? 'Вимкнути фонову музику' : 'Увімкнути фонову музику'}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold shrink-0 whitespace-nowrap ${
              gameState.settings.musicEnabled && !gameState.settings.muted
                ? 'border-slate-700 bg-slate-800/90 text-amber-300 hover:bg-slate-700'
                : 'border-slate-800 bg-slate-900/90 text-slate-500 hover:bg-slate-800'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {gameState.settings.musicEnabled ? 'Музика' : 'Без музики'}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleUpdateAudioSettings({
                ...gameState.settings,
                muted: !gameState.settings.muted,
              })
            }
            aria-label={gameState.settings.muted ? 'Увімкнути звук' : 'Вимкнути звук'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200 hover:bg-slate-700 shrink-0"
          >
            {gameState.settings.muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-amber-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowMenuModal(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
          >
            <Menu className="h-4 w-4" />
            <span className="hidden sm:inline">Меню</span>
          </button>
        </div>
      </header>

      {/* Main 16:9 Stage Viewport */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center bg-[#060912] p-1 sm:p-2">
        <div
          className={`relative aspect-video max-h-full w-full max-w-[1280px] overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950 shadow-2xl ${
            screenShake ? 'animate-stage-shake' : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={() => setHoveredHotspotId(null)}
            onPointerDown={handleCanvasClick}
            className={`h-full w-full touch-none ${
              hoveredHotspotId ? 'cursor-pointer' : 'cursor-crosshair'
            }`}
          />

          {/* Compact mobile objective bar */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 max-w-[85%] rounded-lg bg-slate-950/75 px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur-sm md:hidden">
            {activeScene.title} · {currentObjective}
          </div>

          {/* Subtitle / Story Strip at bottom of canvas */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
            <div className="pointer-events-auto max-w-3xl rounded-xl border border-slate-700/75 bg-slate-950/85 px-4 py-2 text-center shadow-lg backdrop-blur-sm">
              <span className="mr-2 font-display text-xs font-bold text-amber-400">
                {gameState.storySpeaker === 'narrator'
                  ? 'Оповідач:'
                  : gameState.storySpeaker === 'cat'
                    ? 'Кіт Мурчик:'
                    : gameState.storySpeaker === 'liuda'
                      ? 'Продавчиня Люда:'
                      : gameState.storySpeaker === 'pigeon'
                        ? 'Голуб-рекетир:'
                        : gameState.storySpeaker === 'petro'
                          ? 'Охоронець Петро:'
                          : gameState.storySpeaker === 'frog'
                            ? 'Жаба-філософ:'
                            : gameState.storySpeaker === 'robot'
                              ? 'Турнікет «АнтиЗайчик»:'
                              : `${CHARACTERS[gameState.storySpeaker as HeroId]?.name ?? ''}:`}
              </span>
              <span className={`text-slate-100 ${subtitleClass}`}>{gameState.storyLine}</span>
            </div>
          </div>

          {/* Opening Cutscene Bar */}
          {currentCutscene && (
            <div className="absolute inset-x-0 bottom-0 z-20 border-t border-amber-500/40 bg-[#0d1424]/95 p-3 sm:p-4 backdrop-blur-md">
              <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-400">
                    {currentCutscene.speakerName}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-100">{currentCutscene.text}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={finishCutscene}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-700 whitespace-nowrap"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    Пропустити
                  </button>
                  <button
                    type="button"
                    onClick={advanceCutscene}
                    className="inline-flex h-9 items-center rounded-lg bg-amber-500 px-4 text-xs font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
                  >
                    {cutsceneIdx! + 1 < OPENING_CUTSCENE.length ? 'Далі' : 'Почати пригоду'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          {toastText && (
            <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-xl border border-amber-400/50 bg-slate-950/90 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-lg">
              {toastText}
            </div>
          )}

          {/* Smart Hint Popover */}
          {showHintBox && (
            <div className="absolute right-3 top-14 z-20 w-80 max-w-[calc(100%-24px)] rounded-xl border border-amber-400/40 bg-[#11192c]/95 p-4 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-amber-300">
                  {hintData.title}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHintBox(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Закрити
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{hintData.text}</p>
            </div>
          )}
        </div>
      </main>

      {/* Sierra Verb Bar + Inventory Dock */}
      <footer className="shrink-0 border-t border-slate-800/90 bg-[#0d1424] px-2.5 py-2 sm:px-5">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          {/* Verb Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'walk', label: 'Ходити', icon: Footprints },
                { id: 'look', label: 'Огляд', icon: Eye },
                { id: 'use', label: 'Дія', icon: Hand },
                { id: 'talk', label: 'Говорити', icon: MessageSquare },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              const isActive = verb === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setVerb(btn.id);
                    if (btn.id !== 'use') {
                      setCombineMode(false);
                    }
                    audioRef.current?.playSfx('click');
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {btn.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowAllHotspots((v) => !v)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showAllHotspots
                  ? 'border border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              Об’єкти
            </button>

            <button
              type="button"
              onClick={() => setShowHintBox((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
              Підказка
            </button>

            <button
              type="button"
              onClick={() => setShowJournalModal(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Award className="h-3.5 w-3.5 text-amber-400" />
              Журнал ({gameState.unlockedFails.length}/{Object.keys(FAIL_EVENTS).length})
            </button>

            {gameState.inventory.includes('working_flashlight') && (
              <button
                type="button"
                onClick={() =>
                  setGameState((prev) => {
                    const updated = { ...prev, flashlightOn: !prev.flashlightOn };
                    commitSave(updated);
                    return updated;
                  })
                }
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap shrink-0 ${
                  gameState.flashlightOn
                    ? 'bg-yellow-400 text-slate-950'
                    : 'border border-slate-700 bg-slate-800 text-slate-200'
                }`}
              >
                <Flashlight className="h-3.5 w-3.5" />
                {gameState.flashlightOn ? 'Світло: Увімк' : 'Світло: Вимк'}
              </button>
            )}
          </div>

          {/* Inventory & Combine */}
          <div className="flex min-w-0 items-center gap-2">
            {selectedItem && (
              <button
                type="button"
                onClick={() => setCombineMode((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap shrink-0 ${
                  combineMode
                    ? 'bg-sky-400 text-slate-950'
                    : 'border border-sky-500/50 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                }`}
              >
                <Combine className="h-3.5 w-3.5" />
                {combineMode ? 'Обери 2-й предмет' : 'Поєднати'}
              </button>
            )}

            <div className="flex min-h-[42px] flex-1 items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70 px-2 py-1">
              {gameState.inventory.length === 0 ? (
                <span className="px-2 text-xs text-slate-500">
                  Інвентар порожній — досліджуй двір!
                </span>
              ) : (
                gameState.inventory.map((itemId) => {
                  const item = inventorySystem.getItem(itemId);
                  if (!item) return null;
                  const isSelected = selectedItem === itemId;
                  return (
                    <button
                      key={itemId}
                      type="button"
                      onClick={() => handleInventoryClick(itemId)}
                      title={item.description}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700/80 bg-slate-900 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      <ItemIcon kind={item.iconKind} className="h-5 w-5" />
                      <span>{item.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Selected item quick description */}
        {inspectedItem && (
          <div className="mx-auto mt-1.5 flex max-w-[1280px] items-center justify-between gap-2 text-xs text-slate-400">
            <span className="truncate">
              <strong className="text-amber-300">{inspectedItem.name}:</strong>{' '}
              {inspectedItem.description}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedItem(null);
                setInspectItemId(null);
                setCombineMode(false);
              }}
              className="shrink-0 text-slate-500 hover:text-slate-200"
            >
              Скинути вибір
            </button>
          </div>
        )}
      </footer>

      {/* Modals */}
      {activeDialogue && (
        <DialogueModal
          node={activeDialogue.node}
          availableChoices={availableChoices}
          isVoicePlaying={isVoicePlaying}
          subtitleSize={gameState.settings.subtitleSize}
          onSelectChoice={handleSelectChoice}
          onAdvance={handleAdvanceDialogue}
          onReplayVoice={() =>
            audioRef.current?.speak(activeDialogue.node.text, activeDialogue.node.speaker)
          }
          onClose={() => {
            setActiveDialogue(null);
            audioRef.current?.stopVoice();
          }}
        />
      )}

      {activeFail && (
        <FailModal
          fail={activeFail}
          failCount={gameState.failCount}
          onRewind={() => {
            const actor = actorsRef.current[gameState.activeHero];
            if (actor) {
              actor.anim = 'idle';
              actor.animTimer = 0;
            }
            setActiveFail(null);
            audioRef.current?.stopVoice();
          }}
        />
      )}

      {showHeroModal && (
        <HeroModal
          activeHero={gameState.activeHero}
          onSelectHero={handleSwitchHero}
          onClose={() => setShowHeroModal(false)}
        />
      )}

      {showMenuModal && (
        <MenuModal
          settings={gameState.settings}
          onUpdateSettings={handleUpdateAudioSettings}
          onSaveToSlot={(slotId, label) => {
            const saved = SaveManager.save(slotId, gameState, label);
            setGameState(saved);
            showToast(`Збережено у ${label}`);
          }}
          onLoadFromSlot={handleLoadSave}
          onRestart={handleRestart}
          onClose={() => setShowMenuModal(false)}
        />
      )}

      {showJournalModal && (
        <JournalModal
          unlockedFails={gameState.unlockedFails}
          questFlags={gameState.questFlags}
          failCount={gameState.failCount}
          inventoryCount={gameState.inventory.length}
          onClose={() => setShowJournalModal(false)}
        />
      )}

      {showPhasePuzzle && (
        <PhasePuzzleModal
          hasCodeHint={Boolean(
            gameState.questFlags.collector_code_seen ||
              gameState.questFlags.bunker_hint_seen ||
              gameState.inventory.includes('decoded_code')
          )}
          onSolve={() => {
            setShowPhasePuzzle(false);
            audioRef.current?.playSfx('success');
            const actor = actorsRef.current[gameState.activeHero];
            if (actor) {
              actor.anim = 'laugh';
              actor.animTimer = 1.4;
            }
            const line =
              'Фази 7 · 2 · 1 вирівняно! Самовар-реактор знеструмлено, а люк на Телевежу (Акт 3) відкрився!';
            setGameState((prev) => {
              const updated: SaveGameData = {
                ...prev,
                questFlags: {
                  ...prev.questFlags,
                  phases_balanced: true,
                  samovar_disabled: true,
                },
                storyLine: line,
                storySpeaker: prev.activeHero,
              };
              commitSave(updated);
              return updated;
            });
            setSpeechBubble({ text: line, speakerId: gameState.activeHero });
            audioRef.current?.speak(line, gameState.activeHero);
          }}
          onOverloadFail={() => {
            setShowPhasePuzzle(false);
            audioRef.current?.playSfx('spark_fail');
            triggerFail('fail_samovar_overload');
          }}
          onClose={() => setShowPhasePuzzle(false)}
        />
      )}

      {finaleMode && (
        <ActFinaleModal
          mode={finaleMode}
          failCount={gameState.failCount}
          unlockedFails={gameState.unlockedFails}
          inventoryCount={gameState.inventory.length}
          onEnterAct2={() => {
            setFinaleMode(null);
            const target = SCENES.collector;
            const actor = actorsRef.current[gameState.activeHero];
            if (actor) {
              actor.x = target.defaultSpawn.x;
              actor.y = target.defaultSpawn.y;
              actor.path = [];
              actor.anim = 'idle';
            }
            audioRef.current?.playSfx('door');
            setGameState((prev) => {
              const updated: SaveGameData = {
                ...prev,
                act: 2,
                sceneId: target.id,
                questFlags: {
                  ...prev.questFlags,
                  act1_complete: true,
                  manhole_unlocked: true,
                },
                storyLine: target.enterStory,
                storySpeaker: 'narrator',
              };
              commitSave(updated);
              return updated;
            });
            audioRef.current?.speak(target.enterStory, 'narrator');
          }}
          onOpenJournal={() => {
            setFinaleMode(null);
            setShowJournalModal(true);
          }}
          onContinue={() => setFinaleMode(null)}
          onRestart={() => {
            setFinaleMode(null);
            handleRestart();
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
