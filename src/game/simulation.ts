import type {
  ActionFeedback,
  GameSnapshot,
  GrowthStage,
  LightZone,
  NeighborOrder,
  PlantSpecies,
  PlantSpeciesId,
  PotState,
  SimulationTickResult,
  WeatherMood,
} from './types';

export const PLANT_SPECIES: Record<PlantSpeciesId, PlantSpecies> = {
  chamomile: {
    id: 'chamomile',
    name: 'Chamomile Daisy',
    shortLabel: 'Chamomile',
    preferredLight: 'sun',
    growthSeconds: 13,
    minMoisture: 0.35,
    maxMoisture: 0.85,
    harvestScore: 25,
    petalColor: '#F6F0DF',
    accentColor: '#E9B44C',
    foliageColor: '#6E9F72',
    clue: 'Loves the sunlit sill',
  },
  lavender: {
    id: 'lavender',
    name: 'Wild Lavender',
    shortLabel: 'Lavender',
    preferredLight: 'sun',
    growthSeconds: 15,
    minMoisture: 0.22,
    maxMoisture: 0.72,
    harvestScore: 30,
    petalColor: '#A992D8',
    accentColor: '#7C65B3',
    foliageColor: '#7D9B84',
    clue: 'Sunlit sill · light water',
  },
  fern: {
    id: 'fern',
    name: 'Moonlit Fern',
    shortLabel: 'Fern',
    preferredLight: 'shade',
    growthSeconds: 12,
    minMoisture: 0.45,
    maxMoisture: 0.95,
    harvestScore: 25,
    petalColor: '#88C496',
    accentColor: '#5B9A6B',
    foliageColor: '#4E875D',
    clue: 'Thrives on shaded shelf',
  },
  poppy: {
    id: 'poppy',
    name: 'Amber Poppy',
    shortLabel: 'Poppy',
    preferredLight: 'sun',
    growthSeconds: 16,
    minMoisture: 0.38,
    maxMoisture: 0.85,
    harvestScore: 35,
    petalColor: '#E88B5D',
    accentColor: '#C85D3B',
    foliageColor: '#698F66',
    clue: 'Sunlit sill · rich bloom',
  },
  succulent: {
    id: 'succulent',
    name: 'Jade Rosette',
    shortLabel: 'Rosette',
    preferredLight: 'any',
    growthSeconds: 14,
    minMoisture: 0.15,
    maxMoisture: 0.65,
    harvestScore: 28,
    petalColor: '#88BFA4',
    accentColor: '#D67D84',
    foliageColor: '#5E987D',
    clue: 'Happy in sun or shade',
  },
  moonflower: {
    id: 'moonflower',
    name: 'Evening Moonflower',
    shortLabel: 'Moonflower',
    preferredLight: 'shade',
    growthSeconds: 18,
    minMoisture: 0.40,
    maxMoisture: 0.90,
    harvestScore: 45,
    petalColor: '#EAE8F5',
    accentColor: '#98B2DC',
    foliageColor: '#48766A',
    clue: 'Shaded shelf · rare bloom',
  },
};

export const SPECIES_ORDER: PlantSpeciesId[] = [
  'chamomile',
  'lavender',
  'fern',
  'poppy',
  'succulent',
  'moonflower',
];

export const NEIGHBOR_ORDERS: NeighborOrder[] = [
  {
    id: 'order_clara',
    neighborName: 'Clara the Baker',
    title: 'Kettle & Chamomile',
    note: 'A soothing sprig for the bakery tea kettle.',
    requirements: { chamomile: 1 },
    bonusScore: 40,
  },
  {
    id: 'order_mae',
    neighborName: 'Mae the Archivist',
    title: 'Quiet Reading Nook',
    note: 'Cool fern fronds and lavender for the library desk.',
    requirements: { fern: 1, lavender: 1 },
    bonusScore: 65,
  },
  {
    id: 'order_otto',
    neighborName: 'Otto the Clockmaker',
    title: 'Brass & Amber Bench',
    note: 'A bright poppy and a sturdy jade rosette.',
    requirements: { poppy: 1, succulent: 1 },
    bonusScore: 75,
  },
  {
    id: 'order_ren',
    neighborName: 'Ren the Painter',
    title: 'Twilight Palette',
    note: 'Moonflower petals and lavender by lamplight.',
    requirements: { moonflower: 1, lavender: 1 },
    bonusScore: 90,
  },
  {
    id: 'order_festival',
    neighborName: 'Village Lantern Night',
    title: 'Conservatory Garland',
    note: 'Three blooms to drape across the greenhouse archway.',
    requirements: { chamomile: 1, fern: 1, poppy: 1 },
    bonusScore: 120,
  },
];

export const SEASON_TARGET_ORDERS = NEIGHBOR_ORDERS.length;

const POT_STYLES: PotState['potStyle'][] = [
  'terracotta',
  'celadon',
  'ochre',
  'slate',
  'cream',
  'plum',
];

export function getLightZoneForSlot(slotIndex: number): LightZone {
  return slotIndex < 3 ? 'sun' : 'shade';
}

export function createEmptyBasket(): Record<PlantSpeciesId, number> {
  return {
    chamomile: 0,
    lavender: 0,
    fern: 0,
    poppy: 0,
    succulent: 0,
    moonflower: 0,
  };
}

export function createInitialPots(): PotState[] {
  return Array.from({ length: 6 }, (_, index) => {
    const lightZone = getLightZoneForSlot(index);
    const pot: PotState = {
      slotIndex: index,
      lightZone,
      potStyle: POT_STYLES[index],
      plant: null,
    };
    // Seed slot 0 with a gentle sprouting chamomile so the conservatory feels alive at t=0
    if (index === 0) {
      pot.plant = {
        speciesId: 'chamomile',
        progress: 0.45,
        moisture: 0.65,
        plantedAtSec: 0,
        idealPlacementBonusAwarded: true,
      };
    }
    // Seed slot 3 with a sprouting fern in the shaded shelf
    if (index === 3) {
      pot.plant = {
        speciesId: 'fern',
        progress: 0.35,
        moisture: 0.7,
        plantedAtSec: 0,
        idealPlacementBonusAwarded: true,
      };
    }
    return pot;
  });
}

export function createInitialGameState(
  bestScore = 0,
  phase: GameSnapshot['phase'] = 'title'
): GameSnapshot {
  return {
    phase,
    day: 1,
    elapsedSec: 0,
    score: 0,
    bestScore,
    bloomsHarvested: 0,
    ordersCompleted: 0,
    seasonTargetOrders: SEASON_TARGET_ORDERS,
    endlessMode: false,
    activeOrderIndex: 0,
    weather: 'rain',
    selectedTool: 'plant',
    selectedSeed: 'chamomile',
    movingFromSlot: null,
    pots: createInitialPots(),
    basket: createEmptyBasket(),
    lastCatPetSec: -10,
    lastTeaSipSec: -10,
    statusMessage: 'Tend the sunlit sill and shaded shelf.',
  };
}

export function getGrowthStage(progress: number): GrowthStage {
  if (progress >= 1) return 3;
  if (progress >= 0.65) return 2;
  if (progress >= 0.25) return 1;
  return 0;
}

export function isPlantInIdealLight(
  speciesId: PlantSpeciesId,
  lightZone: LightZone
): boolean {
  const pref = PLANT_SPECIES[speciesId].preferredLight;
  return pref === 'any' || pref === lightZone;
}

export function isMoistureComfortable(
  speciesId: PlantSpeciesId,
  moisture: number
): boolean {
  const spec = PLANT_SPECIES[speciesId];
  return moisture >= spec.minMoisture && moisture <= spec.maxMoisture;
}

export function getActiveOrder(state: GameSnapshot): NeighborOrder {
  const idx = state.activeOrderIndex % NEIGHBOR_ORDERS.length;
  return NEIGHBOR_ORDERS[idx];
}

export function canFulfillOrder(
  basket: Record<PlantSpeciesId, number>,
  order: NeighborOrder
): boolean {
  for (const [speciesKey, needed] of Object.entries(order.requirements)) {
    const id = speciesKey as PlantSpeciesId;
    if ((basket[id] ?? 0) < (needed ?? 0)) {
      return false;
    }
  }
  return true;
}

export function stepConservatorySimulation(
  state: GameSnapshot,
  rawDt: number
): { nextState: GameSnapshot; tickResult: SimulationTickResult } {
  if (state.phase !== 'playing') {
    return {
      nextState: state,
      tickResult: { newlyBloomedSlots: [], stateChanged: false },
    };
  }

  const dt = Math.max(0, Math.min(rawDt, 0.05));
  if (dt === 0) {
    return {
      nextState: state,
      tickResult: { newlyBloomedSlots: [], stateChanged: false },
    };
  }

  const nextElapsed = state.elapsedSec + dt;
  const nextDay = 1 + Math.floor(nextElapsed / 45);
  const newlyBloomedSlots: number[] = [];

  // Weather modifies evaporation gently
  const evapWeatherFactor =
    state.weather === 'rain' ? 0.65 : state.weather === 'mist' ? 0.55 : state.weather === 'golden' ? 1.1 : 0.8;

  const nextPots = state.pots.map((pot) => {
    if (!pot.plant) return pot;

    const spec = PLANT_SPECIES[pot.plant.speciesId];
    const zoneEvap = pot.lightZone === 'sun' ? 0.016 : 0.01;
    const nextMoisture = Math.max(
      0.05,
      pot.plant.moisture - zoneEvap * evapWeatherFactor * dt
    );

    let nextProgress = pot.plant.progress;
    if (nextProgress < 1) {
      const lightMult = isPlantInIdealLight(pot.plant.speciesId, pot.lightZone)
        ? 1.45
        : 0.72;
      const moistureMult = isMoistureComfortable(pot.plant.speciesId, nextMoisture)
        ? 1.0
        : 0.32;
      const rate = (1 / spec.growthSeconds) * lightMult * moistureMult;
      nextProgress = Math.min(1, nextProgress + rate * dt);
      if (nextProgress >= 1 && pot.plant.progress < 1) {
        newlyBloomedSlots.push(pot.slotIndex);
      }
    }

    return {
      ...pot,
      plant: {
        ...pot.plant,
        moisture: nextMoisture,
        progress: nextProgress,
      },
    };
  });

  const nextState: GameSnapshot = {
    ...state,
    elapsedSec: nextElapsed,
    day: nextDay,
    pots: nextPots,
  };

  return {
    nextState,
    tickResult: {
      newlyBloomedSlots,
      stateChanged: newlyBloomedSlots.length > 0 || nextDay !== state.day,
    },
  };
}

export function plantSeedInSlot(
  state: GameSnapshot,
  slotIndex: number,
  speciesId: PlantSpeciesId
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const pot = state.pots[slotIndex];
  if (!pot) {
    return {
      nextState: state,
      feedback: { ok: false, kind: 'noop', message: 'Invalid pot slot.', scoreDelta: 0 },
    };
  }
  if (pot.plant) {
    return {
      nextState: state,
      feedback: {
        ok: false,
        kind: 'noop',
        slotIndex,
        message: 'That pot already holds a plant.',
        scoreDelta: 0,
      },
    };
  }

  const spec = PLANT_SPECIES[speciesId];
  const ideal = isPlantInIdealLight(speciesId, pot.lightZone);
  const scoreDelta = ideal ? 8 : 4;
  const nextScore = state.score + scoreDelta;

  const nextPots = state.pots.map((p) =>
    p.slotIndex === slotIndex
      ? {
          ...p,
          plant: {
            speciesId,
            progress: 0.06,
            moisture: 0.65,
            plantedAtSec: state.elapsedSec,
            idealPlacementBonusAwarded: ideal,
          },
        }
      : p
  );

  const msg = ideal
    ? `Planted ${spec.shortLabel} in its ideal ${pot.lightZone} spot.`
    : `Planted ${spec.shortLabel}. Tip: ${spec.clue}.`;

  return {
    nextState: {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      pots: nextPots,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind: 'plant',
      slotIndex,
      speciesId,
      message: msg,
      scoreDelta,
    },
  };
}

export function waterPotSlot(
  state: GameSnapshot,
  slotIndex: number
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const pot = state.pots[slotIndex];
  if (!pot || !pot.plant) {
    return {
      nextState: state,
      feedback: {
        ok: false,
        kind: 'noop',
        slotIndex,
        message: 'Plant a seed in this pot before watering.',
        scoreDelta: 0,
      },
    };
  }

  const spec = PLANT_SPECIES[pot.plant.speciesId];
  const prevMoisture = pot.plant.moisture;
  const nextMoisture = Math.min(1, prevMoisture + 0.36);
  const neededWater = prevMoisture < spec.maxMoisture - 0.05;
  const scoreDelta = neededWater ? 4 : 0;
  const nextScore = state.score + scoreDelta;
  const nextProgress =
    pot.plant.progress < 1
      ? Math.min(1, pot.plant.progress + (neededWater ? 0.06 : 0.01))
      : 1;

  const nextPots = state.pots.map((p) =>
    p.slotIndex === slotIndex && p.plant
      ? {
          ...p,
          plant: {
            ...p.plant,
            moisture: nextMoisture,
            progress: nextProgress,
          },
        }
      : p
  );

  const msg = neededWater
    ? `Watered ${spec.shortLabel} (${Math.round(nextMoisture * 100)}% moisture).`
    : `${spec.shortLabel} soil is already well soaked.`;

  return {
    nextState: {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      pots: nextPots,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind: 'water',
      slotIndex,
      speciesId: pot.plant.speciesId,
      message: msg,
      scoreDelta,
    },
  };
}

export function moveOrSwapPot(
  state: GameSnapshot,
  slotIndex: number
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const targetPot = state.pots[slotIndex];
  if (!targetPot) {
    return {
      nextState: state,
      feedback: { ok: false, kind: 'noop', message: 'Invalid slot.', scoreDelta: 0 },
    };
  }

  if (state.movingFromSlot === null) {
    if (!targetPot.plant) {
      return {
        nextState: state,
        feedback: {
          ok: false,
          kind: 'noop',
          slotIndex,
          message: 'Select a potted plant first to move it.',
          scoreDelta: 0,
        },
      };
    }
    const spec = PLANT_SPECIES[targetPot.plant.speciesId];
    return {
      nextState: {
        ...state,
        movingFromSlot: slotIndex,
        statusMessage: `Lifted ${spec.shortLabel}. Click any slot to place it.`,
      },
      feedback: {
        ok: true,
        kind: 'move_pick',
        slotIndex,
        speciesId: targetPot.plant.speciesId,
        message: `Lifted ${spec.shortLabel}.`,
        scoreDelta: 0,
      },
    };
  }

  if (state.movingFromSlot === slotIndex) {
    return {
      nextState: {
        ...state,
        movingFromSlot: null,
        statusMessage: 'Set the pot back down.',
      },
      feedback: {
        ok: true,
        kind: 'noop',
        slotIndex,
        message: 'Set the pot back down.',
        scoreDelta: 0,
      },
    };
  }

  const fromSlot = state.movingFromSlot;
  const fromPot = state.pots[fromSlot];
  const fromPlant = fromPot.plant;
  const toPlant = targetPot.plant;

  let scoreDelta = 0;
  let updatedFromPlant = toPlant;
  let updatedToPlant = fromPlant;

  if (updatedToPlant && !updatedToPlant.idealPlacementBonusAwarded) {
    if (isPlantInIdealLight(updatedToPlant.speciesId, targetPot.lightZone)) {
      scoreDelta += 6;
      updatedToPlant = { ...updatedToPlant, idealPlacementBonusAwarded: true };
    }
  }
  if (updatedFromPlant && !updatedFromPlant.idealPlacementBonusAwarded) {
    if (isPlantInIdealLight(updatedFromPlant.speciesId, fromPot.lightZone)) {
      scoreDelta += 6;
      updatedFromPlant = { ...updatedFromPlant, idealPlacementBonusAwarded: true };
    }
  }

  const nextPots = state.pots.map((p) => {
    if (p.slotIndex === fromSlot) {
      return { ...p, plant: updatedFromPlant };
    }
    if (p.slotIndex === slotIndex) {
      return { ...p, plant: updatedToPlant };
    }
    return p;
  });

  const nextScore = state.score + scoreDelta;
  const movedName = fromPlant ? PLANT_SPECIES[fromPlant.speciesId].shortLabel : 'Pot';
  const msg =
    scoreDelta > 0
      ? `Placed ${movedName} in its ideal ${targetPot.lightZone} spot.`
      : `Moved ${movedName} to the ${targetPot.lightZone} shelf.`;

  return {
    nextState: {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      movingFromSlot: null,
      pots: nextPots,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind: 'move_swap',
      slotIndex,
      speciesId: fromPlant?.speciesId,
      message: msg,
      scoreDelta,
    },
  };
}

export function harvestPotSlot(
  state: GameSnapshot,
  slotIndex: number
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const pot = state.pots[slotIndex];
  if (!pot || !pot.plant) {
    return {
      nextState: state,
      feedback: {
        ok: false,
        kind: 'noop',
        slotIndex,
        message: 'This pot is empty.',
        scoreDelta: 0,
      },
    };
  }

  if (pot.plant.progress < 1) {
    const pct = Math.round(pot.plant.progress * 100);
    return {
      nextState: state,
      feedback: {
        ok: false,
        kind: 'noop',
        slotIndex,
        speciesId: pot.plant.speciesId,
        message: `${PLANT_SPECIES[pot.plant.speciesId].shortLabel} is still growing (${pct}%).`,
        scoreDelta: 0,
      },
    };
  }

  const speciesId = pot.plant.speciesId;
  const spec = PLANT_SPECIES[speciesId];
  const idealBonus = isPlantInIdealLight(speciesId, pot.lightZone) ? 10 : 0;
  let scoreDelta = spec.harvestScore + idealBonus;

  const nextBasket = {
    ...state.basket,
    [speciesId]: (state.basket[speciesId] ?? 0) + 1,
  };

  const nextPots = state.pots.map((p) =>
    p.slotIndex === slotIndex ? { ...p, plant: null } : p
  );

  let nextOrdersCompleted = state.ordersCompleted;
  let nextActiveOrderIndex = state.activeOrderIndex;
  let nextPhase = state.phase;
  let completedOrder: NeighborOrder | undefined;
  let kind: ActionFeedback['kind'] = 'harvest';

  const activeOrder = getActiveOrder(state);
  if (canFulfillOrder(nextBasket, activeOrder)) {
    // Consume required blooms
    for (const [key, qty] of Object.entries(activeOrder.requirements)) {
      const reqId = key as PlantSpeciesId;
      nextBasket[reqId] = Math.max(0, nextBasket[reqId] - (qty ?? 0));
    }
    scoreDelta += activeOrder.bonusScore;
    nextOrdersCompleted += 1;
    nextActiveOrderIndex += 1;
    completedOrder = activeOrder;
    kind = 'order_complete';

    if (!state.endlessMode && nextOrdersCompleted >= state.seasonTargetOrders) {
      nextPhase = 'gameover';
      kind = 'season_complete';
    }
  }

  const nextScore = state.score + scoreDelta;
  const nextBloomsHarvested = state.bloomsHarvested + 1;
  const msg =
    kind === 'season_complete'
      ? `Season complete! Delivered ${completedOrder?.title}.`
      : kind === 'order_complete'
      ? `Delivered "${completedOrder?.title}" for ${completedOrder?.neighborName}!`
      : `Harvested ${spec.shortLabel} (+${scoreDelta} warmth).`;

  return {
    nextState: {
      ...state,
      phase: nextPhase,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      bloomsHarvested: nextBloomsHarvested,
      ordersCompleted: nextOrdersCompleted,
      activeOrderIndex: nextActiveOrderIndex,
      pots: nextPots,
      basket: nextBasket,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind,
      slotIndex,
      speciesId,
      orderCompleted: completedOrder,
      message: msg,
      scoreDelta,
    },
  };
}

export function applyToolToSlot(
  state: GameSnapshot,
  slotIndex: number
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  if (state.phase !== 'playing') {
    return {
      nextState: state,
      feedback: { ok: false, kind: 'noop', message: 'Game is not active.', scoreDelta: 0 },
    };
  }

  const pot = state.pots[slotIndex];
  if (!pot) {
    return {
      nextState: state,
      feedback: { ok: false, kind: 'noop', message: 'Invalid slot.', scoreDelta: 0 },
    };
  }

  switch (state.selectedTool) {
    case 'plant':
      // Smart cozy affordance: if clicking a full-bloom pot while holding plant tool, hint or harvest?
      // Keep explicit tools clean, but if pot is empty plant the seed.
      return plantSeedInSlot(state, slotIndex, state.selectedSeed);
    case 'water':
      return waterPotSlot(state, slotIndex);
    case 'move':
      return moveOrSwapPot(state, slotIndex);
    case 'harvest':
      return harvestPotSlot(state, slotIndex);
  }
}

export function petConservatoryCat(
  state: GameSnapshot
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const onCooldown = state.elapsedSec - state.lastCatPetSec < 4;
  const scoreDelta = onCooldown ? 0 : 3;
  const nextScore = state.score + scoreDelta;
  const msg = 'Miso purrs softly beside the warm radiator.';

  return {
    nextState: {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      lastCatPetSec: onCooldown ? state.lastCatPetSec : state.elapsedSec,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind: 'pet_cat',
      message: msg,
      scoreDelta,
    },
  };
}

export function sipConservatoryTea(
  state: GameSnapshot
): { nextState: GameSnapshot; feedback: ActionFeedback } {
  const onCooldown = state.elapsedSec - state.lastTeaSipSec < 6;
  const scoreDelta = onCooldown ? 0 : 3;
  const nextScore = state.score + scoreDelta;
  const msg = 'A warm sip of chamomile tea while the rain patters.';

  return {
    nextState: {
      ...state,
      score: nextScore,
      bestScore: Math.max(state.bestScore, nextScore),
      lastTeaSipSec: onCooldown ? state.lastTeaSipSec : state.elapsedSec,
      statusMessage: msg,
    },
    feedback: {
      ok: true,
      kind: 'sip_tea',
      message: msg,
      scoreDelta,
    },
  };
}

export function cycleWeatherMood(current: WeatherMood): WeatherMood {
  const order: WeatherMood[] = ['rain', 'golden', 'mist', 'starlight'];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}
