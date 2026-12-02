// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps,
// and the renderer paints what is there. The game moves between four screens: title, play,
// paused and game over.
//
// ?seed=N fixes the random stream. ?shot=garden|harvest|season (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_OVER, EVENT_HARVESTED } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_PAUSE, ACTION_HARVEST, ACTION_BUY, TOOL_CAN, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, plotAtPoint } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** Seconds between cursor steps while a direction key is held. */
const CURSOR_REPEAT = 0.18;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, scene.cursor, scene.tool);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let cursor = { bed: 0, index: 0 };
  let cursorTimer = 0;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    cursor = { bed: 0, index: 0 };
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds with 1-4, water with the can, harvest with H.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`The year is over. Final score ${world.state.score} coins. Best ${best}.`);
  }

  /** Use the held tool on the cursor plot; a mature crop is harvested first. */
  function useTool() {
    const plot = world.plotAt(cursor.bed, cursor.index);
    if (!plot) return;
    if (plot.crop && world.stageOf(plot) >= 3) {
      if (world.harvest(cursor.bed, cursor.index) & EVENT_HARVESTED) announce(world.state.log);
      return;
    }
    const tool = input.getTool();
    if (tool === TOOL_CAN) world.water(cursor.bed, cursor.index);
    else world.plant(cursor.bed, cursor.index, tool);
    announce(world.state.log);
  }

  function moveCursor(dir) {
    if (dir.x !== 0) cursor.index = Math.max(0, Math.min(5, cursor.index + dir.x));
    if (dir.y !== 0) cursor.bed = Math.max(0, Math.min(3, cursor.bed + dir.y));
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (screen === SCREEN_PLAY) {
      if (actions & ACTION_END_DAY) {
        const events = world.endDay();
        if (events & EVENT_OVER) endGame();
        else announce(world.state.log);
      }
      if (actions & ACTION_HARVEST) {
        if (world.harvest(cursor.bed, cursor.index) & EVENT_HARVESTED) announce(world.state.log);
      }
      if (actions & ACTION_BUY) {
        const tool = input.getTool();
        if (tool !== TOOL_CAN) world.buySeed(tool);
        announce(world.state.log);
      }
      if (actions & ACTION_CONFIRM) useTool();
    }
    if (input.takeMouseDown()) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PLAY) useTool();
    }
  }

  function step(now) {
    // Keyboard cursor: step once, then repeat while held.
    const dir = input.direction();
    if (dir.x !== 0 || dir.y !== 0) {
      cursorTimer -= STEP;
      if (cursorTimer <= 0) {
        moveCursor(dir);
        cursorTimer = CURSOR_REPEAT;
      }
    } else {
      cursorTimer = 0;
    }
    // Mouse hover moves the cursor to the plot under it.
    const mouse = input.getMouse();
    if (mouse) {
      const plot = plotAtPoint(mouse.x, mouse.y);
      if (plot) cursor = plot;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        step(now);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, cursor, input.getTool());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sprout Seasons. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
