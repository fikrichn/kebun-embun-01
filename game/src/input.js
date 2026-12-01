// KEBUN EMBUN — keyboard and mouse live here.
// One file, one job: turn clicks and keys into state actions.

import {
  BED_COUNT, CROP_LIST, HARVEST_HEAD_Y, HARVEST_ROW_H, HARVEST_ROWS_Y,
  ORDER_CARDS_Y, ORDER_CARD_H, ORDER_HEAD_Y, PANEL_W, PANEL_X, SEED_BUY_W,
  SEED_HEAD_Y, SEED_ROW_H, SEED_ROWS_Y, SHOP_BTN_H, SHOP_Y, SLEEP_BTN, WELL,
  bedRect,
} from './config.js';
import {
  applyFertilizer, buyBigCan, buyFertilizer, buySeed, createState, deliverOrder,
  droplets, floater, harvestBed, plantBed, refillWater, sellHarvest,
  shooCaterpillar, sleep, stageOf, waterBed,
} from './state.js';

export function createUi() {
  return { mouseX: 0, mouseY: 0, mouseInside: false, hover: { kind: 'none', index: -1 } };
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** What the point (x, y) is over: a bed, a panel row, a button, or nothing. */
export function hoverAt(x, y) {
  for (let i = 0; i < BED_COUNT; i++) {
    if (inside(x, y, bedRect(i))) return { kind: 'bed', index: i };
  }
  if (inside(x, y, WELL)) return { kind: 'well', index: -1 };
  if (inside(x, y, SLEEP_BTN)) return { kind: 'sleep', index: -1 };
  if (x >= PANEL_X && x <= PANEL_X + PANEL_W) {
    for (let i = 0; i < CROP_LIST.length; i++) {
      const sy = SEED_ROWS_Y + i * SEED_ROW_H;
      if (y >= sy && y < sy + SEED_ROW_H) {
        const buyX = PANEL_X + PANEL_W - SEED_BUY_W - 10;
        if (x >= buyX && x <= buyX + SEED_BUY_W) return { kind: 'buy-seed', index: i };
        return { kind: 'seed', index: i };
      }
    }
    for (let i = 0; i < CROP_LIST.length; i++) {
      const hy = HARVEST_ROWS_Y + i * HARVEST_ROW_H;
      if (y >= hy && y < hy + HARVEST_ROW_H) return { kind: 'harvest', index: i };
    }
    for (let i = 0; i < 3; i++) {
      const oy = ORDER_CARDS_Y + i * ORDER_CARD_H;
      if (y >= oy && y < oy + ORDER_CARD_H) return { kind: 'order', index: i };
    }
    const w = (PANEL_W - 12) / 2;
    if (y >= SHOP_Y && y <= SHOP_Y + SHOP_BTN_H) {
      if (x >= PANEL_X && x <= PANEL_X + w) return { kind: 'shop-can', index: -1 };
      if (x >= PANEL_X + w + 12 && x <= PANEL_X + w + 12 + w) return { kind: 'shop-fert', index: -1 };
    }
  }
  return { kind: 'none', index: -1 };
}

function clickBed(state, ui, sfx, i) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 40;
  if (state.tool === 'seed') {
    if (plantBed(state, i)) sfx.plant();
    else sfx.error();
    return;
  }
  if (state.tool === 'can') {
    if (waterBed(state, i)) {
      droplets(state, cx, cy);
      sfx.water();
    } else sfx.error();
    return;
  }
  if (state.tool === 'fertilizer') {
    if (applyFertilizer(state, i)) sfx.plant();
    else sfx.error();
    return;
  }
  // Hand tool: shoo a caterpillar, or harvest a ripe plant.
  if (bed.caterpillar) {
    if (shooCaterpillar(state, i)) sfx.pop();
    return;
  }
  if (bed.crop && stageOf(bed.crop, bed.daysGrown) >= 4) {
    if (harvestBed(state, i)) {
      floater(state, cx, cy - 30, '+1 panen', '#2b8a3e');
      sfx.harvest();
    }
    return;
  }
  if (bed.crop) sfx.error();
}

function click(state, ui, sfx, holder) {
  const h = ui.hover;
  if (h.kind === 'bed') {
    clickBed(state, ui, sfx, h.index);
  } else if (h.kind === 'well') {
    if (refillWater(state)) sfx.water();
    else sfx.error();
  } else if (h.kind === 'sleep') {
    sleep(state);
    if (state.over) sfx.storm();
    else sfx.sleep();
  } else if (h.kind === 'seed') {
    state.selectedSeed = CROP_LIST[h.index];
    state.tool = 'seed';
    sfx.pop();
  } else if (h.kind === 'buy-seed') {
    if (buySeed(state, CROP_LIST[h.index])) sfx.coin();
    else sfx.error();
  } else if (h.kind === 'harvest') {
    if (sellHarvest(state, CROP_LIST[h.index])) sfx.coin();
    else sfx.error();
  } else if (h.kind === 'order') {
    if (deliverOrder(state, h.index)) sfx.coin();
    else sfx.error();
  } else if (h.kind === 'shop-can') {
    if (buyBigCan(state)) sfx.coin();
    else sfx.error();
  } else if (h.kind === 'shop-fert') {
    if (buyFertilizer(state)) sfx.coin();
    else sfx.error();
  }
}

export function attachInput(canvas, holder, ui, sfx) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.mouseInside = true;
    ui.hover = hoverAt(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouseInside = false;
    ui.hover = { kind: 'none', index: -1 };
  });
  canvas.addEventListener('click', (e) => {
    sfx.ensure();
    const state = holder.state;
    if (state.over || state.paused) return;
    const p = toGame(e);
    ui.hover = hoverAt(p.x, p.y);
    click(state, ui, sfx, holder);
  });
  window.addEventListener('keydown', (e) => {
    const state = holder.state;
    if (e.key === ' ') {
      e.preventDefault();
      if (!state.over && !state.paused) {
        sfx.ensure();
        sleep(state);
        if (state.over) sfx.storm();
        else sfx.sleep();
      }
      return;
    }
    if (e.key === 'p' || e.key === 'P') {
      if (!state.over) state.paused = !state.paused;
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      state.muted = !state.muted;
      sfx.muted = state.muted;
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      holder.state = createState();
      return;
    }
    if (state.over || state.paused) return;
    sfx.ensure();
    if (e.key >= '1' && e.key <= '5') {
      state.selectedSeed = CROP_LIST[Number(e.key) - 1];
      state.tool = 'seed';
      sfx.pop();
    } else if (e.key === 'q' || e.key === 'Q') {
      state.tool = 'can';
      sfx.pop();
    } else if (e.key === 'e' || e.key === 'E') {
      state.tool = 'fertilizer';
      sfx.pop();
    } else if (e.key === 'h' || e.key === 'H') {
      state.tool = 'hand';
      sfx.pop();
    }
  });
}
