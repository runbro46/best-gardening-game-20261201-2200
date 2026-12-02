// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The garden: 4 beds, 6 plots each. */
export const BEDS = 4;
export const PLOTS_PER_BED = 6;

/** Days in a season, seasons in a year. A year is 28 days; the game ends after day 28. */
export const DAYS_PER_SEASON = 7;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TOTAL_DAYS = 28;

/** Energy (stamina) per day; planting, watering and harvesting each cost 1. */
export const ENERGY_PER_DAY = 20;

/** Coins at the start, and seeds in the starting pouch. */
export const START_COINS = 20;
export const START_SEEDS = { radish: 4, carrot: 3, pumpkin: 2, berry: 2 };

/**
 * Crops. days = watered days to mature; seed = price of one seed; sell = coins for one
 * harvest; season = the season this crop loves (double sell price there); stages are
 * seed -> sprout -> growing -> mature.
 */
export const CROPS = {
  radish: { name: 'Radish', days: 2, seed: 2, sell: 6, season: 0, sprout: '#7ed957', fruit: '#e5534b', stem: '#3e9b4f' },
  carrot: { name: 'Carrot', days: 3, seed: 4, sell: 12, season: 1, sprout: '#7ed957', fruit: '#f28c28', stem: '#3e9b4f' },
  pumpkin: { name: 'Pumpkin', days: 4, seed: 8, sell: 20, season: 2, sprout: '#7ed957', fruit: '#f2a007', stem: '#3e9b4f' },
  berry: { name: 'Frostberry', days: 3, seed: 6, sell: 15, season: 3, sprout: '#8fd0ff', fruit: '#7b5cff', stem: '#3e9b4f' },
};
export const CROP_KEYS = ['radish', 'carrot', 'pumpkin', 'berry'];

/** Moisture: 0 dry, 1 moist, 2 wet. Watering sets a plot to wet. */
export const MOISTURE_MAX = 2;

export const PALETTE = {
  backdrop: '#20291f',
  sky: '#2c3a2e',
  soil: '#5a3d28',
  soilDry: '#6b4a30',
  soilWet: '#3d2716',
  bedEdge: '#8a6a44',
  grass: '#4a7c43',
  panel: '#263325',
  panelEdge: '#3d5238',
  text: '#f2f0e4',
  muted: '#a8b39a',
  gold: '#f2c94c',
  water: '#4fc3f7',
  energy: '#ffcf4d',
  heart: '#e5534b',
  seasonSpring: '#7ed957',
  seasonSummer: '#f2c94c',
  seasonAutumn: '#f28c28',
  seasonWinter: '#8fd0ff',
};

export const SEASON_COLORS = ['#7ed957', '#f2c94c', '#f28c28', '#8fd0ff'];

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sprout-seasons.best';
