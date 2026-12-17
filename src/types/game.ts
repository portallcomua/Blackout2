export type HeroId = 'vynnyk' | 'zelia' | 'villain' | 'galya';
export type SpeakerId =
  | HeroId
  | 'cat'
  | 'liuda'
  | 'pigeon'
  | 'petro'
  | 'frog'
  | 'robot'
  | 'narrator';
export type VerbMode = 'walk' | 'look' | 'use' | 'talk';
export type AnimState =
  | 'idle'
  | 'walk'
  | 'talk'
  | 'look'
  | 'interact'
  | 'surprised'
  | 'laugh'
  | 'fail_ko';

export type FacingDir = 'left' | 'right' | 'front' | 'back';

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SceneCondition {
  hasFlags?: string[];
  notFlags?: string[];
  hasItems?: string[];
  notItems?: string[];
  heroIs?: HeroId[];
}

export interface SceneHotspot {
  id: string;
  name: string;
  bounds: RectBox;
  walkTo: Point2D;
  facing?: FacingDir;
  visibleWhen?: SceneCondition;
  /** Visual marker style rendered on canvas if prop is dynamic */
  propVisual?:
    | 'tracks'
    | 'cat'
    | 'key_glint'
    | 'crowbar'
    | 'sparks'
    | 'flashlight'
    | 'tape'
    | 'plan_glow'
    | 'shed_door_open'
    | 'battery_spark'
    | 'liuda'
    | 'pigeon'
    | 'tower_lift_teapot'
    | 'manhole_open'
    | 'shop_candles'
    | 'frog'
    | 'keycard_glint'
    | 'petro'
    | 'turnstile'
    | 'samovar_steam'
    | 'drone_pigeons'
    | 'roof_teapot_glow'
    | 'festive_tea'
    | 'market_generator'
    | 'silpo_kso_glow'
    | 'fora_fridge_glow'
    | 'atb_bag_glow';
  targetScene?: string;
  targetSpawn?: Point2D;
}

export interface ForegroundProp {
  id: string;
  kind: 'bush_left' | 'fence_post' | 'bucket_corner' | 'rope_foreground' | 'barrel_corner';
  x: number;
  y: number;
  w: number;
  h: number;
  sortY: number;
}

export type SceneAmbientKind =
  | 'night_yard'
  | 'shed_interior'
  | 'shop_interior'
  | 'tower_square'
  | 'underground_tunnel'
  | 'dispatch_room'
  | 'bunker_reactor'
  | 'tv_rooftop'
  | 'festive_yard'
  | 'market_alley';

export interface SceneData {
  id: string;
  act: number;
  title: string;
  subtitle: string;
  backdropUrl: string;
  ambientKind: SceneAmbientKind;
  walkPolygon: Point2D[];
  obstacles: RectBox[];
  scaleRange: { minY: number; maxY: number; minScale: number; maxScale: number };
  defaultSpawn: Point2D;
  hotspots: SceneHotspot[];
  foregroundProps: ForegroundProp[];
  enterStory: string;
}

export interface CharacterDef {
  id: HeroId;
  name: string;
  role: string;
  skill: string;
  portraitUrl: string;
  accentColor: string;
  coatColor: string;
  hairColor: string;
  skinColor: string;
  pantsColor: string;
}

export interface ActorRuntime {
  id: HeroId;
  x: number;
  y: number;
  facing: FacingDir;
  anim: AnimState;
  animTimer: number;
  path: Point2D[];
  onArrive?: () => void;
}

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  iconKind:
    | 'nut'
    | 'taranka'
    | 'pie'
    | 'rusty_key'
    | 'crowbar'
    | 'flashlight_body'
    | 'duct_tape'
    | 'batteries'
    | 'working_flashlight'
    | 'secret_plan'
    | 'makeshift_hook'
    | 'custom_nut'
    | 'rope'
    | 'pepper'
    | 'fiery_pie'
    | 'mega_battery'
    | 'magic_teapot'
    | 'access_card'
    | 'gold_fuse'
    | 'decoded_code'
    | 'silpo_croissant'
    | 'fora_coupon'
    | 'atb_bag'
    | 'energy_kvass';
}

export interface ItemCombination {
  itemA: string;
  itemB: string;
  resultItem: string;
  message: string;
  speaker: SpeakerId;
  grantFlag?: string;
}

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId: string | null;
  condition?: SceneCondition;
  setFlags?: string[];
  giveItem?: string;
  removeItem?: string;
  triggerFailId?: string;
}

export interface DialogueNode {
  id: string;
  speaker: SpeakerId;
  speakerName: string;
  emotion?: 'neutral' | 'happy' | 'angry' | 'surprised' | 'scheming';
  text: string;
  nextNodeId?: string | null;
  setFlags?: string[];
  giveItem?: string;
  removeItem?: string;
  triggerFailId?: string;
  choices?: DialogueChoice[];
}

export interface FailEvent {
  id: string;
  title: string;
  narratorLine: string;
  heroReaction: string;
  bonusItem?: string;
  bonusFlag?: string;
  bonusNotice?: string;
}

export interface CutsceneStep {
  id: string;
  speaker: SpeakerId;
  speakerName: string;
  text: string;
  moveActor?: { heroId: HeroId; to: Point2D };
  anim?: { heroId: HeroId; state: AnimState };
  sfx?: 'door' | 'pickup' | 'spark_fail' | 'success' | 'step' | 'combine';
}

export interface AudioSettings {
  musicVol: number;
  voiceVol: number;
  sfxVol: number;
  musicEnabled: boolean;
  muted: boolean;
  subtitleSize: 'sm' | 'md' | 'lg';
}

export interface SaveGameData {
  schemaVersion: number;
  slotId: string;
  label: string;
  savedAt: string;
  act: number;
  sceneId: string;
  activeHero: HeroId;
  heroPositions: Record<HeroId, { x: number; y: number; facing: FacingDir }>;
  inventory: string[];
  questFlags: Record<string, boolean>;
  failCount: number;
  unlockedFails: string[];
  storyLine: string;
  storySpeaker: SpeakerId;
  flashlightOn: boolean;
  settings: AudioSettings;
}
