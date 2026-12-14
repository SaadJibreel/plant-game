export type PlantSpeciesId =
  | 'chamomile'
  | 'lavender'
  | 'fern'
  | 'poppy'
  | 'succulent'
  | 'moonflower';

export type LightZone = 'sun' | 'shade';
export type LightPreference = 'sun' | 'shade' | 'any';

export type ToolId = 'plant' | 'water' | 'move' | 'harvest';

export type WeatherMood = 'rain' | 'golden' | 'mist' | 'starlight';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type GrowthStage = 0 | 1 | 2 | 3; // 0: Seed, 1: Sprout, 2: Budding, 3: Full Bloom

export interface PlantSpecies {
  id: PlantSpeciesId;
  name: string;
  shortLabel: string;
  preferredLight: LightPreference;
  growthSeconds: number;
  minMoisture: number;
  maxMoisture: number;
  harvestScore: number;
  petalColor: string;
  accentColor: string;
  foliageColor: string;
  clue: string;
}

export interface PotState {
  slotIndex: number; // 0..2 = sunlit sill, 3..5 = shaded shelf
  lightZone: LightZone;
  potStyle: 'terracotta' | 'celadon' | 'ochre' | 'slate' | 'cream' | 'plum';
  plant: {
    speciesId: PlantSpeciesId;
    progress: number; // 0..1
    moisture: number; // 0..1
    plantedAtSec: number;
    idealPlacementBonusAwarded: boolean;
  } | null;
}

export interface NeighborOrder {
  id: string;
  neighborName: string;
  title: string;
  note: string;
  requirements: Partial<Record<PlantSpeciesId, number>>;
  bonusScore: number;
}

export interface GameSnapshot {
  phase: GamePhase;
  day: number;
  elapsedSec: number;
  score: number;
  bestScore: number;
  bloomsHarvested: number;
  ordersCompleted: number;
  seasonTargetOrders: number;
  endlessMode: boolean;
  activeOrderIndex: number;
  weather: WeatherMood;
  selectedTool: ToolId;
  selectedSeed: PlantSpeciesId;
  movingFromSlot: number | null;
  pots: PotState[];
  basket: Record<PlantSpeciesId, number>;
  lastCatPetSec: number;
  lastTeaSipSec: number;
  statusMessage: string;
}

export interface SimulationTickResult {
  newlyBloomedSlots: number[];
  stateChanged: boolean;
}

export interface ActionFeedback {
  ok: boolean;
  kind:
    | 'plant'
    | 'water'
    | 'move_pick'
    | 'move_swap'
    | 'harvest'
    | 'order_complete'
    | 'season_complete'
    | 'pet_cat'
    | 'sip_tea'
    | 'noop';
  slotIndex?: number;
  speciesId?: PlantSpeciesId;
  orderCompleted?: NeighborOrder;
  message: string;
  scoreDelta: number;
}
