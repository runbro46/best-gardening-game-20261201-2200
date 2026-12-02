// Keyboard and mouse input. The gardener moves a cursor over the beds with the arrow keys
// or WASD (or the mouse); number keys 1-4 pick a seed, 5/W picks the watering can, H
// harvests, Space/Enter uses the held tool on the plot under the cursor, N ends the day.

import { CROP_KEYS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_END_DAY = 2;
export const ACTION_PAUSE = 4;
export const ACTION_HARVEST = 8;
export const ACTION_BUY = 16;

/** Tools the gardener can hold: a seed kind, or the watering can. */
export const TOOL_CAN = 'can';

export function createInput(canvas) {
  let actions = 0;
  let moveX = 0;
  let moveY = 0;
  let tool = TOOL_CAN;
  let mousePlot = null;
  let mouseDown = false;
  const keys = new Set();

  function press(action) {
    actions |= action;
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { press(ACTION_CONFIRM); event.preventDefault(); }
    else if (key === 'n') press(ACTION_END_DAY);
    else if (key === 'p' || key === 'escape') press(ACTION_PAUSE);
    else if (key === 'h') press(ACTION_HARVEST);
    else if (key === 'b') press(ACTION_BUY);
    else if (key >= '1' && key <= '4') tool = CROP_KEYS[Number(key) - 1];
    else if (key === '5' || key === 'w') tool = TOOL_CAN;
    keys.add(key);
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    return { x, y };
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mousePlot = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function onMouseDown(event) {
    if (event.button === 0) mouseDown = true;
  }

  function onMouseUp(event) {
    if (event.button === 0) mouseDown = false;
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    direction,
    getTool() {
      return tool;
    },
    setTool(next) {
      tool = next;
    },
    /** The mouse position in canvas pixels, or null when the mouse never moved. */
    getMouse() {
      return mousePlot;
    },
    /** True on the frame the mouse button is pressed; consumed by takeMouseDown. */
    takeMouseDown() {
      const down = mouseDown;
      mouseDown = false;
      return down;
    },
    destroy() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
