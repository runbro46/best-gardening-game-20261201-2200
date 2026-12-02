// Painting: the garden, the crops at each growth stage, the watering can in hand, and the
// HUD — score at the top, energy and day in a corner, the season calendar, and the seed and
// harvest inventory. One canvas, one logical size (1280x720), scaled to the window.

import {
  FIELD, BEDS, PLOTS_PER_BED, CROPS, CROP_KEYS, DAYS_PER_SEASON, SEASON_NAMES,
  SEASON_COLORS, TOTAL_DAYS, PALETTE, FONT,
} from './config.js';
import { stageOf } from './world.js';
import { TOOL_CAN } from './input.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

/** Garden geometry: 4 beds stacked, 6 plots in each. */
const BED_X = 90;
const BED_W = 1100;
const BED_Y0 = 84;
const BED_H = 108;
const BED_GAP = 12;
const PLOT_PAD = 8;

export function plotRect(bed, index) {
  const plotW = BED_W / PLOTS_PER_BED;
  return {
    x: BED_X + index * plotW + PLOT_PAD,
    y: BED_Y0 + bed * (BED_H + BED_GAP) + 10,
    w: plotW - PLOT_PAD * 2,
    h: BED_H - 20,
  };
}

/** Which plot (if any) a logical point lies on. */
export function plotAtPoint(x, y) {
  for (let bed = 0; bed < BEDS; bed += 1) {
    for (let i = 0; i < PLOTS_PER_BED; i += 1) {
      const r = plotRect(bed, i);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed, index: i };
    }
  }
  return null;
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(str, x, y, size, color, align = 'left', weight = '600') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  /** A crop at its growth stage, drawn centred at (cx, cy) with the given size. */
  function drawPlant(cropKey, stage, cx, cy, size) {
    const crop = CROPS[cropKey];
    const s = size / 40;
    if (stage === 0) {
      // Seeds: three dots in the soil.
      ctx.fillStyle = '#d9c9a8';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.arc(cx + i * 9 * s, cy + 8 * s, 3.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    // Stem.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12 * s);
    ctx.lineTo(cx, cy - 8 * s);
    ctx.stroke();
    if (stage === 1) {
      // Sprout: two small leaves.
      ctx.fillStyle = crop.sprout;
      ctx.beginPath();
      ctx.ellipse(cx - 7 * s, cy - 4 * s, 7 * s, 4 * s, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 7 * s, cy - 4 * s, 7 * s, 4 * s, 0.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    // Leaves.
    ctx.fillStyle = crop.sprout;
    for (const [dx, dy, rot] of [[-10, -2, -0.6], [10, -2, 0.6], [0, -10, 0]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, 9 * s, 5 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 2) return;
    // Mature: fruit, bright and ready.
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-7, -14], [6, -16], [0, -8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 9 * s, cy - 16 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  /** The watering can, drawn in hand next to the cursor. */
  function drawCan(x, y, size) {
    const s = size / 40;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.25);
    // Spout.
    ctx.strokeStyle = '#9fb3c8';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(10 * s, -4 * s);
    ctx.lineTo(26 * s, -14 * s);
    ctx.stroke();
    // Rose (the sprinkler head).
    ctx.fillStyle = '#7d94a8';
    ctx.beginPath();
    ctx.arc(28 * s, -15 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.fillStyle = '#4fc3f7';
    roundRect(-14 * s, -14 * s, 26 * s, 24 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = '#2f8fc4';
    roundRect(-14 * s, 2 * s, 26 * s, 8 * s, 4 * s);
    ctx.fill();
    // Handle.
    ctx.strokeStyle = '#2f8fc4';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.arc(-14 * s, -2 * s, 8 * s, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    // Water drops.
    ctx.fillStyle = '#bfe9ff';
    for (const [dx, dy] of [[30, -6], [36, 0], [32, 6]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(state, tool) {
    // Top bar: day + season on the left, coins + score in the middle, the season calendar
    // to its right, energy and counts in the far corner. Nothing overlaps.
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 64, FIELD.width, 2);

    const season = Math.floor((state.day - 1) / DAYS_PER_SEASON) % 4;
    text(`Day ${state.day}/${TOTAL_DAYS}`, 24, 24, 22, PALETTE.text);
    text(`${SEASON_NAMES[season]}  ·  Day ${((state.day - 1) % DAYS_PER_SEASON) + 1} of ${DAYS_PER_SEASON}`, 24, 48, 14, SEASON_COLORS[season]);

    // Coins (the score) centred between the left block and the calendar.
    text(`🪙 ${state.coins} coins`, 400, 26, 26, PALETTE.gold, 'center', '700');
    text(`score ${state.score}`, 400, 50, 13, PALETTE.muted, 'center');

    // Season calendar: four chips with the year's progress.
    const calX = 560;
    const calY = 12;
    const chipW = 96;
    const chipH = 40;
    for (let i = 0; i < 4; i += 1) {
      const x = calX + i * (chipW + 8);
      const current = i === season;
      ctx.fillStyle = current ? SEASON_COLORS[i] : PALETTE.panelEdge;
      roundRect(x, calY, chipW, chipH, 8);
      ctx.fill();
      text(SEASON_NAMES[i].slice(0, 3), x + chipW / 2, calY + 13, 13, current ? '#1d2419' : PALETTE.text, 'center', '700');
      // Day dots for the season.
      for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
        const passed = i < season || (i === season && d < ((state.day - 1) % DAYS_PER_SEASON));
        ctx.fillStyle = passed ? '#1d2419' : 'rgba(29,36,25,0.35)';
        if (!current) ctx.fillStyle = passed ? PALETTE.text : 'rgba(238,241,245,0.3)';
        ctx.beginPath();
        ctx.arc(x + 14 + d * 11, calY + 30, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Right: energy (stamina) in the corner.
    text(`⚡ ${state.energy} energy`, FIELD.width - 24, 24, 20, PALETTE.energy, 'right');
    let growing = 0;
    let mature = 0;
    for (const row of state.plots) {
      for (const plot of row) {
        if (plot.crop) {
          if (stageOf(plot) >= 3) mature += 1;
          else growing += 1;
        }
      }
    }
    text(`🌱 ${growing} growing · 🌾 ${mature} ready`, FIELD.width - 24, 48, 13, PALETTE.muted, 'right');

    // Bottom bar: seed and harvest inventory, the held tool, and the log.
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 576, FIELD.width, 144);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, 576, FIELD.width, 2);
    text('SEEDS  (1-4 plant · 5/W can · H harvest · B buy seed · N end day)', 24, 596, 13, PALETTE.muted);
    let x = 24;
    for (const key of CROP_KEYS) {
      const crop = CROPS[key];
      const held = tool === key;
      ctx.fillStyle = held ? '#3d5238' : PALETTE.panelEdge;
      roundRect(x, 608, 170, 52, 8);
      ctx.fill();
      drawPlant(key, 3, x + 24, 640, 34);
      text(`${crop.name}`, x + 48, 622, 14, PALETTE.text, 'left', '700');
      const bonus = crop.season === season ? ' ×2!' : '';
      text(`×${state.seeds[key]}  ${crop.seed}c→${crop.sell}c${bonus}`, x + 48, 644, 12, PALETTE.muted);
      x += 178;
    }
    // Harvest totals (abbreviated so the line fits its box).
    const hx = x + 8;
    ctx.fillStyle = PALETTE.panelEdge;
    roundRect(hx, 608, 250, 52, 8);
    ctx.fill();
    text('HARVEST', hx + 12, 622, 12, PALETTE.muted, 'left', '700');
    const parts = CROP_KEYS.map((k) => `${CROPS[k].name.slice(0, 3)} ${state.harvested[k]}`);
    text(parts.join(' · '), hx + 12, 644, 12, PALETTE.text);
    // Held tool in hand.
    const toolX = hx + 262;
    text('IN HAND', toolX, 622, 12, PALETTE.muted);
    if (tool === TOOL_CAN) {
      drawCan(toolX + 18, 646, 26);
      text('Watering can', toolX + 56, 644, 14, PALETTE.water, 'left', '700');
    } else {
      drawPlant(tool, 0, toolX + 18, 646, 32);
      text(`${CROPS[tool].name} seed`, toolX + 56, 644, 14, PALETTE.text, 'left', '700');
    }
    // Log line.
    text(state.log, 24, 700 - 14, 14, PALETTE.muted);
  }

  function drawGarden(state, cursor) {
    // Grass backdrop.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 64, FIELD.width, 512);
    // Beds.
    for (let bed = 0; bed < BEDS; bed += 1) {
      const bedY = BED_Y0 + bed * (BED_H + BED_GAP);
      ctx.fillStyle = PALETTE.bedEdge;
      roundRect(BED_X - 10, bedY, BED_W + 20, BED_H, 12);
      ctx.fill();
      ctx.fillStyle = PALETTE.soilDry;
      roundRect(BED_X, bedY + 4, BED_W, BED_H - 8, 8);
      ctx.fill();
      for (let i = 0; i < PLOTS_PER_BED; i += 1) {
        const plot = state.plots[bed][i];
        const r = plotRect(bed, i);
        ctx.fillStyle = plot.moisture === 2 ? PALETTE.soilWet : plot.moisture === 1 ? PALETTE.soil : PALETTE.soilDry;
        roundRect(r.x, r.y, r.w, r.h, 8);
        ctx.fill();
        // Furrow lines.
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let f = 1; f <= 2; f += 1) {
          ctx.beginPath();
          ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
          ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
          ctx.stroke();
        }
        if (plot.crop) {
          drawPlant(plot.crop, stageOf(plot), r.x + r.w / 2, r.y + r.h / 2 + 6, 44);
          if (stageOf(plot) >= 3) {
            text('READY', r.x + r.w / 2, r.y + 14, 11, PALETTE.gold, 'center', '700');
          }
        }
        // Moisture drops.
        if (plot.moisture > 0) {
          ctx.fillStyle = '#4fc3f7';
          ctx.beginPath();
          ctx.arc(r.x + r.w - 14, r.y + 14, 4, 0, Math.PI * 2);
          ctx.fill();
          if (plot.moisture === 2) {
            ctx.beginPath();
            ctx.arc(r.x + r.w - 24, r.y + 14, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      // Bed label.
      text(`Bed ${bed + 1}`, BED_X - 10, bedY + BED_H / 2, 13, '#d9c9a8', 'right');
    }
    // Cursor: bright outline + the watering can in hand.
    if (cursor) {
      const r = plotRect(cursor.bed, cursor.index);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
      ctx.stroke();
      drawCan(r.x + r.w - 16, r.y + r.h - 6, 36);
    }
  }

  function drawTitle(best) {
    ctx.fillStyle = 'rgba(16,22,15,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('🌱 Sprout Seasons', FIELD.width / 2, 210, 56, PALETTE.text, 'center', '700');
    text('A year in the garden: plant, water, harvest — and mind the seasons.', FIELD.width / 2, 262, 20, PALETTE.muted, 'center');
    text('Radish loves Spring · Carrot loves Summer · Pumpkin loves Autumn · Frostberry loves Winter', FIELD.width / 2, 300, 17, PALETTE.gold, 'center');
    text('A crop sells for double in its loved season. Water carries between days.', FIELD.width / 2, 330, 16, PALETTE.muted, 'center');
    text('1-4 plant seeds · 5/W watering can · H harvest · B buy seed · N end day', FIELD.width / 2, 380, 16, PALETTE.text, 'center');
    text('Press Space or click to start', FIELD.width / 2, 440, 22, PALETTE.water, 'center', '700');
    if (best > 0) text(`Best score: ${best} coins`, FIELD.width / 2, 480, 16, PALETTE.muted, 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(16,22,15,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Paused', FIELD.width / 2, 330, 48, PALETTE.text, 'center', '700');
    text('Press P or Space to keep gardening', FIELD.width / 2, 380, 18, PALETTE.muted, 'center');
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(16,22,15,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('🌻 The year is over!', FIELD.width / 2, 240, 48, PALETTE.text, 'center', '700');
    text(`Final score: ${state.score} coins`, FIELD.width / 2, 300, 26, PALETTE.gold, 'center', '700');
    const total = CROP_KEYS.reduce((sum, k) => sum + state.harvested[k], 0);
    text(`You harvested ${total} crops across 28 days.`, FIELD.width / 2, 340, 18, PALETTE.muted, 'center');
    if (state.score > best) text('A new best score!', FIELD.width / 2, 372, 18, PALETTE.water, 'center', '700');
    else if (best > 0) text(`Best score: ${best} coins`, FIELD.width / 2, 372, 18, PALETTE.muted, 'center');
    text('Press Space or click to play again', FIELD.width / 2, 430, 20, PALETTE.text, 'center', '700');
  }

  function draw(state, screen, best, cursor, tool) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawGarden(state, screen === SCREEN_PLAY ? cursor : null);
    drawHud(state, tool);
    if (screen === SCREEN_TITLE) drawTitle(best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, plotRect, plotAtPoint };
}
