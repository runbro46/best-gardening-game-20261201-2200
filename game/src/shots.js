// The screenshot scenes behind ?shot=garden|harvest|season. Each one plays the real rules
// forward from a fresh garden with a fixed scripted gardener (plant, water, harvest, end the
// day), so the frame is what a short game really looks like and the same seed always gives
// the same frame. No randomness is used: the script is fixed.

import { SCREEN_PLAY } from './render.js';
import { stageOf } from './world.js';
import { TOOL_CAN } from './input.js';

function waterAll(world) {
  for (let bed = 0; bed < 4; bed += 1) {
    for (let i = 0; i < 6; i += 1) {
      const plot = world.plotAt(bed, i);
      if (plot && plot.crop) world.water(bed, i);
    }
  }
}

function harvestAll(world) {
  for (let bed = 0; bed < 4; bed += 1) {
    for (let i = 0; i < 6; i += 1) {
      const plot = world.plotAt(bed, i);
      if (plot && plot.crop && stageOf(plot) >= 3) world.harvest(bed, i);
    }
  }
}

/**
 * The opening: day 1 plants 10 plots (3 radish, 3 carrot, 2 pumpkin, 2 berry) and waters
 * them; day 2 buys and plants 4 more radishes in bed 3. Ends on day 3 with 14 plots at a
 * mix of stages — mature radishes, growing carrots, sprouting pumpkins and berries.
 */
function opening(world) {
  const day1 = [
    [0, 0, 'radish'], [0, 1, 'radish'], [0, 2, 'radish'],
    [0, 3, 'carrot'], [0, 4, 'carrot'], [0, 5, 'carrot'],
    [1, 0, 'pumpkin'], [1, 1, 'pumpkin'],
    [1, 2, 'berry'], [1, 3, 'berry'],
  ];
  for (const [bed, index, key] of day1) world.plant(bed, index, key);
  waterAll(world);
  world.endDay();
  for (let i = 0; i < 4; i += 1) world.buySeed('radish');
  for (let i = 0; i < 4; i += 1) world.plant(2, i, 'radish');
  waterAll(world);
  world.endDay();
}

/** One day of the scripted gardener: harvest what's ready, plant pumpkins in empty plots, water all. */
function scriptedDay(world) {
  harvestAll(world);
  for (let bed = 0; bed < 4; bed += 1) {
    for (let i = 0; i < 6; i += 1) {
      const plot = world.plotAt(bed, i);
      if (plot && !plot.crop && world.state.seeds.pumpkin < 1) world.buySeed('pumpkin');
      if (plot && !plot.crop) world.plant(bed, i, 'pumpkin');
    }
  }
  waterAll(world);
  world.endDay();
}

/**
 * Set `world` to the named scene (garden, harvest or season; any other name is garden) and
 * return the screen to draw, the best score to show, and the cursor + tool to draw in hand.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'harvest' && name !== 'season') {
    // Garden: day 3 of spring, 14 plots at a mix of stages, watered soil.
    opening(world);
    waterAll(world);
    return { screen: SCREEN_PLAY, best: 0, cursor: { bed: 0, index: 3 }, tool: TOOL_CAN };
  }
  if (name === 'harvest') {
    // Harvest: day 6, the first radishes sold and fresh carrots in, 14 crops mature.
    opening(world);
    waterAll(world);
    harvestAll(world);
    // The freed plots get fresh carrots — bought at the market first, since the pouch is empty.
    for (let i = 0; i < 3; i += 1) world.buySeed('carrot');
    for (const [bed, index] of [[0, 0], [0, 1], [0, 2]]) world.plant(bed, index, 'carrot');
    world.endDay();
    waterAll(world);
    world.endDay();
    waterAll(world);
    world.endDay();
    waterAll(world);
    return { screen: SCREEN_PLAY, best: 36, cursor: { bed: 1, index: 0 }, tool: TOOL_CAN };
  }
  // Season: day 15, the first day of autumn — pumpkins in their loved season, the calendar
  // showing autumn, a garden full of pumpkins at several stages.
  opening(world);
  waterAll(world);
  while (world.state.day < 15) scriptedDay(world);
  // Day 15 opens fresh: the garden is moist from yesterday, energy is full.
  return { screen: SCREEN_PLAY, best: 120, cursor: { bed: 2, index: 2 }, tool: TOOL_CAN };
}
