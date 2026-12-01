// KEBUN EMBUN — screenshot staging.
// One file, one job: put the garden in a fixed, readable state for each
// screenshot (?shot=cover|water|orders|storm), straight from the real game.

import { CROPS } from './config.js';
import { bedRect } from './config.js';

function setBed(state, i, cropId, daysGrown, opts) {
  const o = opts || {};
  state.beds[i] = {
    crop: cropId,
    daysGrown,
    watered: !!o.watered,
    wilted: !!o.wilted,
    wiltDays: o.wilted ? 1 : 0,
    caterpillar: !!o.caterpillar,
    fertilized: !!o.fertilized,
  };
}

function clearBeds(state) {
  for (let i = 0; i < state.beds.length; i++) {
    state.beds[i] = {
      crop: null, daysGrown: 0, watered: false,
      wilted: false, wiltDays: 0, caterpillar: false, fertilized: false,
    };
  }
}

export function applyShot(state, name, ui) {
  clearBeds(state);
  state.over = false;
  state.paused = false;
  state.storm = false;
  state.fade = 0;
  state.fx = [];
  if (name === 'cover') {
    // The full garden: six beds at different stages, can in hand, stocked
    // seed and harvest panels, three orders, the 7-day calendar on screen.
    state.day = 3;
    state.coins = 86;
    state.stars = 2;
    state.water = 7;
    state.waterMax = 10;
    state.fertilizer = 2;
    state.seeds = { cabai: 2, wortel: 3, tomat: 1, bunga: 2, jagung: 1 };
    state.harvest = { cabai: 3, wortel: 2, tomat: 1, bunga: 0, jagung: 0 };
    setBed(state, 0, 'cabai', 2, { watered: true });
    setBed(state, 1, 'wortel', 1, {});
    setBed(state, 2, 'tomat', 2, { caterpillar: true });
    setBed(state, 3, 'bunga', 3, { watered: true });
    setBed(state, 4, 'jagung', 2, { wilted: true });
    setBed(state, 5, 'cabai', 0, {});
    state.orders = [
      { crop: 'tomat', qty: 3, reward: 59, stars: 1, done: false },
      { crop: 'wortel', qty: 2, reward: 25, stars: 1, done: false },
      { crop: 'cabai', qty: 2, reward: 29, stars: 1, done: true },
    ];
    state.tool = 'can';
    state.selectedSeed = 'cabai';
    state.message = 'Hari ke-3: kebun mulai rimbun. Siram yang layu, usir ulatnya!';
    // Park the watering can over a thirsty bed, as if mid-watering.
    const r = bedRect(1);
    ui.mouseX = r.x + r.w / 2;
    ui.mouseY = r.y + r.h / 2;
    ui.mouseInside = true;
    return;
  }
  if (name === 'water') {
    // Close-up of watering: the can over a young tomato bed, droplets in
    // the air, the gauge showing the water going down.
    state.day = 2;
    state.coins = 54;
    state.stars = 1;
    state.water = 8;
    state.waterMax = 10;
    state.fertilizer = 1;
    state.seeds = { cabai: 3, wortel: 2, tomat: 2, bunga: 1, jagung: 1 };
    state.harvest = { cabai: 1, wortel: 0, tomat: 0, bunga: 0, jagung: 0 };
    setBed(state, 0, 'tomat', 1, { watered: true });
    setBed(state, 1, 'tomat', 1, {});
    setBed(state, 2, 'wortel', 2, { watered: true });
    setBed(state, 3, 'cabai', 1, {});
    setBed(state, 4, 'bunga', 1, { watered: true });
    setBed(state, 5, 'jagung', 0, {});
    state.orders = [
      { crop: 'tomat', qty: 2, reward: 41, stars: 1, done: false },
      { crop: 'cabai', qty: 3, reward: 41, stars: 1, done: false },
      { crop: 'wortel', qty: 2, reward: 25, stars: 1, done: false },
    ];
    state.tool = 'can';
    state.selectedSeed = 'tomat';
    state.message = 'Siram tiap bedeng sekali sehari, biar tumbuh semalam.';
    const r = bedRect(1);
    ui.mouseX = r.x + r.w / 2;
    ui.mouseY = r.y + r.h / 2;
    ui.mouseInside = true;
    for (let i = 0; i < 10; i++) {
      state.fx.push({
        kind: 'drop', x: r.x + r.w / 2 - 30 + i * 7, y: r.y + r.h / 2 - 30,
        vy: 90 + i * 8, life: 0.9,
      });
    }
    return;
  }
  if (name === 'orders') {
    // The order board, mid-day: one order ready to deliver, one half done.
    state.day = 4;
    state.coins = 112;
    state.stars = 3;
    state.water = 5;
    state.waterMax = 15;
    state.hasBigCan = true;
    state.fertilizer = 3;
    state.seeds = { cabai: 1, wortel: 2, tomat: 2, bunga: 1, jagung: 0 };
    state.harvest = { cabai: 4, wortel: 3, tomat: 2, bunga: 1, jagung: 1 };
    setBed(state, 0, 'cabai', 2, { watered: true });
    setBed(state, 1, 'tomat', 3, { watered: true });
    setBed(state, 2, 'jagung', 3, {});
    setBed(state, 3, 'bunga', 3, { watered: true });
    setBed(state, 4, 'wortel', 2, { watered: true });
    setBed(state, 5, 'tomat', 2, { caterpillar: true });
    state.orders = [
      { crop: 'tomat', qty: 2, reward: 41, stars: 1, done: false },
      { crop: 'cabai', qty: 4, reward: 53, stars: 1, done: false },
      { crop: 'wortel', qty: 2, reward: 25, stars: 1, done: true },
    ];
    state.tool = 'seed';
    state.selectedSeed = 'tomat';
    state.message = 'Pesanan tomat sudah bisa dikirim — klik kartunya di papan!';
    return;
  }
  if (name === 'storm') {
    // Day 7: the storm is here, ripe crops wait in every bed, the barn is full.
    state.day = 7;
    state.storm = true;
    state.coins = 148;
    state.stars = 5;
    state.water = 6;
    state.waterMax = 15;
    state.hasBigCan = true;
    state.fertilizer = 0;
    state.seeds = { cabai: 0, wortel: 1, tomat: 0, bunga: 0, jagung: 0 };
    state.harvest = { cabai: 6, wortel: 5, tomat: 4, bunga: 3, jagung: 2 };
    setBed(state, 0, 'cabai', 2, { watered: true });
    setBed(state, 1, 'tomat', 3, { watered: true });
    setBed(state, 2, 'jagung', 4, {});
    setBed(state, 3, 'bunga', 3, { watered: true });
    setBed(state, 4, 'wortel', 2, { watered: true });
    setBed(state, 5, 'cabai', 2, {});
    state.orders = [
      { crop: 'jagung', qty: 2, reward: 55, stars: 1, done: false },
      { crop: 'tomat', qty: 3, reward: 59, stars: 1, done: false },
      { crop: 'bunga', qty: 2, reward: 35, stars: 1, done: true },
    ];
    state.tool = 'hand';
    state.selectedSeed = 'cabai';
    state.message = 'Hari ke-7 — BADAI! Panen semua yang siap, lalu tidur.';
    return;
  }
  // Unknown shot name: leave the fresh day-1 garden alone.
  void CROPS;
}
