import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyToolToSlot,
  canFulfillOrder,
  createInitialGameState,
  cycleWeatherMood,
  getActiveOrder,
  getGrowthStage,
  harvestPotSlot,
  moveOrSwapPot,
  petConservatoryCat,
  plantSeedInSlot,
  sipConservatoryTea,
  stepConservatorySimulation,
  waterPotSlot,
} from './simulation';

test('initial state boots with 6 pots, 2 seeded starters, and title phase', () => {
  const state = createInitialGameState(120, 'title');
  assert.equal(state.phase, 'title');
  assert.equal(state.bestScore, 120);
  assert.equal(state.pots.length, 6);
  assert.equal(state.pots[0].lightZone, 'sun');
  assert.equal(state.pots[3].lightZone, 'shade');
  assert.ok(state.pots[0].plant);
  assert.equal(state.pots[0].plant.speciesId, 'chamomile');
  assert.ok(state.pots[3].plant);
  assert.equal(state.pots[3].plant.speciesId, 'fern');
});

test('planting, watering, and growing a seed reaches full bloom', () => {
  let state = createInitialGameState(0, 'playing');
  const planted = plantSeedInSlot(state, 1, 'lavender');
  assert.equal(planted.feedback.ok, true);
  assert.equal(planted.feedback.kind, 'plant');
  assert.ok(planted.nextState.pots[1].plant);
  assert.equal(planted.nextState.score, 8); // ideal sun spot

  state = planted.nextState;
  // Simulate 25 seconds in 0.05s steps, watering halfway
  for (let i = 0; i < 500; i++) {
    if (i === 200) {
      state = waterPotSlot(state, 1).nextState;
    }
    state = stepConservatorySimulation(state, 0.05).nextState;
  }

  const grownPlant = state.pots[1].plant;
  assert.ok(grownPlant);
  assert.equal(grownPlant.progress, 1);
  assert.equal(getGrowthStage(grownPlant.progress), 3);
});

test('clamping dt prevents huge jumps and paused phase freezes simulation', () => {
  const playing = createInitialGameState(0, 'playing');
  const paused = { ...playing, phase: 'paused' as const };

  const pausedStep = stepConservatorySimulation(paused, 10);
  assert.equal(pausedStep.nextState.elapsedSec, 0);

  const clampedStep = stepConservatorySimulation(playing, 5);
  assert.equal(clampedStep.nextState.elapsedSec, 0.05);
});

test('moving and swapping pots transfers plants and awards ideal light bonus', () => {
  let state = createInitialGameState(0, 'playing');
  // Plant fern (prefers shade) into sunlit slot 1
  state = plantSeedInSlot(state, 1, 'fern').nextState;
  assert.equal(state.pots[1].plant?.idealPlacementBonusAwarded, false);

  // Pick up from slot 1
  const pick = moveOrSwapPot(state, 1);
  assert.equal(pick.nextState.movingFromSlot, 1);

  // Move to empty shaded slot 4
  const drop = moveOrSwapPot(pick.nextState, 4);
  assert.equal(drop.feedback.kind, 'move_swap');
  assert.equal(drop.nextState.movingFromSlot, null);
  assert.equal(drop.nextState.pots[1].plant, null);
  assert.equal(drop.nextState.pots[4].plant?.speciesId, 'fern');
  assert.equal(drop.nextState.pots[4].plant?.idealPlacementBonusAwarded, true);
  assert.ok(drop.feedback.scoreDelta > 0);
});

test('harvesting blooms fulfills neighbor orders and completes the season', () => {
  let state = createInitialGameState(0, 'playing');
  // Force slot 0 chamomile to full bloom and harvest it -> fulfills Order 1 (Clara: 1 chamomile)
  state = {
    ...state,
    pots: state.pots.map((p) =>
      p.slotIndex === 0 && p.plant ? { ...p, plant: { ...p.plant, progress: 1 } } : p
    ),
  };

  const firstHarvest = harvestPotSlot(state, 0);
  assert.equal(firstHarvest.feedback.ok, true);
  assert.equal(firstHarvest.feedback.kind, 'order_complete');
  assert.equal(firstHarvest.nextState.ordersCompleted, 1);
  assert.equal(firstHarvest.nextState.bloomsHarvested, 1);
  assert.equal(firstHarvest.nextState.pots[0].plant, null);
  assert.equal(getActiveOrder(firstHarvest.nextState).id, 'order_mae');

  // Verify season completion when reaching target orders
  let almostDone = {
    ...firstHarvest.nextState,
    ordersCompleted: firstHarvest.nextState.seasonTargetOrders - 1,
    activeOrderIndex: 4, // Village Lantern Night: chamomile, fern, poppy
    basket: {
      ...firstHarvest.nextState.basket,
      chamomile: 1,
      fern: 1,
      poppy: 0,
    },
    pots: firstHarvest.nextState.pots.map((p) =>
      p.slotIndex === 2
        ? {
            ...p,
          plant: {
            speciesId: 'poppy' as const,
            progress: 1,
            moisture: 0.6,
            plantedAtSec: 10,
            idealPlacementBonusAwarded: true,
          },
          }
        : p
    ),
  };

  assert.equal(canFulfillOrder(almostDone.basket, getActiveOrder(almostDone)), false);
  const finalHarvest = harvestPotSlot(almostDone, 2);
  assert.equal(finalHarvest.feedback.kind, 'season_complete');
  assert.equal(finalHarvest.nextState.phase, 'gameover');
  assert.equal(finalHarvest.nextState.ordersCompleted, almostDone.seasonTargetOrders);
});

test('applyToolToSlot routes selected tool and ambient props respect cooldowns', () => {
  let state = createInitialGameState(0, 'playing');
  state = { ...state, selectedTool: 'water' };
  const waterRes = applyToolToSlot(state, 0);
  assert.equal(waterRes.feedback.kind, 'water');

  const pet1 = petConservatoryCat({ ...waterRes.nextState, elapsedSec: 10 });
  assert.equal(pet1.feedback.scoreDelta, 3);
  const pet2 = petConservatoryCat({ ...pet1.nextState, elapsedSec: 11 });
  assert.equal(pet2.feedback.scoreDelta, 0);

  const tea1 = sipConservatoryTea({ ...pet2.nextState, elapsedSec: 10 });
  assert.equal(tea1.feedback.scoreDelta, 3);

  assert.equal(cycleWeatherMood('rain'), 'golden');
  assert.equal(cycleWeatherMood('starlight'), 'rain');
});
