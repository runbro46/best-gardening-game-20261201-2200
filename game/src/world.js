// The garden's state and rules: planting, watering, harvesting, days and seasons.
// A plot holds either nothing or one crop with a growth counter and a moisture level.
// A crop grows one step per day it is watered (moisture > 0); a dry plot does not grow.
// Water carries between days: a wet plot stays wet one extra day, then dries out.

import {
  BEDS, PLOTS_PER_BED, CROPS, CROP_KEYS, DAYS_PER_SEASON, TOTAL_DAYS,
  ENERGY_PER_DAY, START_COINS, START_SEEDS, MOISTURE_MAX,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 4;
export const EVENT_DAY = 8;
export const EVENT_OVER = 16;
export const EVENT_DENIED = 32;

/** Stage of a crop: 0 seed, 1 sprout, 2 growing, 3 mature (ready to harvest). */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const days = CROPS[plot.crop].days;
  if (plot.growth >= days) return 3;
  if (plot.growth >= Math.ceil(days * 0.66)) return 2;
  if (plot.growth >= 1) return 1;
  return 0;
}

export function createWorld(random) {
  const state = {
    day: 1,
    coins: START_COINS,
    energy: ENERGY_PER_DAY,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, carrot: 0, pumpkin: 0, berry: 0 },
    score: 0,
    over: false,
    // plots[bed][index] = { crop: null | key, growth: 0, moisture: 0 }
    plots: [],
    log: '',
  };

  function freshPlots() {
    const plots = [];
    for (let bed = 0; bed < BEDS; bed += 1) {
      const row = [];
      for (let i = 0; i < PLOTS_PER_BED; i += 1) row.push({ crop: null, growth: 0, moisture: 0 });
      plots.push(row);
    }
    return plots;
  }

  function seasonOf(day) {
    return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
  }

  function dayInSeason(day) {
    return ((day - 1) % DAYS_PER_SEASON) + 1;
  }

  function sellPrice(key) {
    const crop = CROPS[key];
    return crop.season === seasonOf(state.day) ? crop.sell * 2 : crop.sell;
  }

  function reset() {
    state.day = 1;
    state.coins = START_COINS;
    state.energy = ENERGY_PER_DAY;
    state.seeds = { ...START_SEEDS };
    state.harvested = { radish: 0, carrot: 0, pumpkin: 0, berry: 0 };
    state.score = 0;
    state.over = false;
    state.plots = freshPlots();
    state.log = 'Welcome to Sprout Seasons! Plant a seed, water it, harvest it.';
  }

  function plotAt(bed, index) {
    if (bed < 0 || bed >= BEDS || index < 0 || index >= PLOTS_PER_BED) return null;
    return state.plots[bed][index];
  }

  /** Plant a seed of `key` in a plot. Costs 1 energy and 1 seed. Returns an event flag. */
  function plant(bed, index, key) {
    const plot = plotAt(bed, index);
    if (!plot || plot.crop) return EVENT_DENIED;
    if (state.energy < 1) { state.log = 'Out of energy — end the day to rest.'; return EVENT_DENIED; }
    if ((state.seeds[key] ?? 0) < 1) { state.log = `No ${CROPS[key].name} seeds left — buy more at the market.`; return EVENT_DENIED; }
    state.seeds[key] -= 1;
    state.energy -= 1;
    plot.crop = key;
    plot.growth = 0;
    plot.moisture = 0;
    state.log = `Planted ${CROPS[key].name}. Water it to help it grow.`;
    return EVENT_PLANTED;
  }

  /** Buy one seed of `key` at the market. Costs coins, no energy. */
  function buySeed(key) {
    const price = CROPS[key].seed;
    if (state.coins < price) { state.log = `Not enough coins for a ${CROPS[key].name} seed (${price}).`; return EVENT_DENIED; }
    state.coins -= price;
    state.seeds[key] = (state.seeds[key] ?? 0) + 1;
    state.log = `Bought a ${CROPS[key].name} seed for ${price} coins.`;
    return EVENT_PLANTED;
  }

  /** Water a plot: sets moisture to wet. Costs 1 energy. */
  function water(bed, index) {
    const plot = plotAt(bed, index);
    if (!plot || !plot.crop) return EVENT_DENIED;
    if (plot.moisture >= MOISTURE_MAX) { state.log = 'Already soaked — it will grow tonight.'; return EVENT_DENIED; }
    if (state.energy < 1) { state.log = 'Out of energy — end the day to rest.'; return EVENT_DENIED; }
    state.energy -= 1;
    plot.moisture = MOISTURE_MAX;
    state.log = 'Watered. The soil is dark and damp.';
    return EVENT_WATERED;
  }

  /** Harvest a mature crop. Costs 1 energy, pays coins (double in its loved season). */
  function harvest(bed, index) {
    const plot = plotAt(bed, index);
    if (!plot || !plot.crop) return EVENT_DENIED;
    if (stageOf(plot) < 3) { state.log = 'Not ready yet — it still needs more watered days.'; return EVENT_DENIED; }
    if (state.energy < 1) { state.log = 'Out of energy — end the day to rest.'; return EVENT_DENIED; }
    const key = plot.crop;
    const price = sellPrice(key);
    state.energy -= 1;
    state.coins += price;
    state.score += price;
    state.harvested[key] += 1;
    plot.crop = null;
    plot.growth = 0;
    plot.moisture = 0;
    state.log = `Harvested ${CROPS[key].name} for ${price} coins${CROPS[key].season === seasonOf(state.day) ? ' — season bonus!' : '.'}`;
    return EVENT_HARVESTED;
  }

  /** End the day: crops grow on watered plots, moisture dries one step, energy refills. */
  function endDay() {
    if (state.over) return EVENT_NONE;
    for (let bed = 0; bed < BEDS; bed += 1) {
      for (let i = 0; i < PLOTS_PER_BED; i += 1) {
        const plot = state.plots[bed][i];
        if (!plot.crop) continue;
        if (plot.moisture > 0) {
          plot.growth += 1;
          plot.moisture -= 1;
        }
      }
    }
    state.day += 1;
    state.energy = ENERGY_PER_DAY;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      state.log = `The year is over! Final score: ${state.score} coins.`;
      return EVENT_DAY | EVENT_OVER;
    }
    state.log = `Day ${state.day} of ${TOTAL_DAYS} — ${['Spring', 'Summer', 'Autumn', 'Winter'][seasonOf(state.day)]}. Water your crops!`;
    return EVENT_DAY;
  }

  /** How many plots hold a crop at each stage (for the HUD and the shots). */
  function counts() {
    let empty = 0;
    let growing = 0;
    let mature = 0;
    for (const row of state.plots) {
      for (const plot of row) {
        if (!plot.crop) empty += 1;
        else if (stageOf(plot) >= 3) mature += 1;
        else growing += 1;
      }
    }
    return { empty, growing, mature };
  }

  reset();

  return {
    state,
    reset,
    plotAt,
    plant,
    buySeed,
    water,
    harvest,
    endDay,
    stageOf,
    counts,
    seasonOf,
    dayInSeason,
    sellPrice,
  };
}
