// KEBUN EMBUN — all canvas drawing lives here.
// One file, one job: turn the state into the garden you see.

import {
  BED_COUNT, CAL_BOX, CAL_GAP, CAL_X, CAL_Y, CROP_LIST, CROPS, DAYS_TOTAL,
  GAME_SUBTITLE, GAME_TITLE, HARVEST_HEAD_Y, HARVEST_ROW_H, HARVEST_ROWS_Y,
  LOG_RECT, ORDER_CARDS_Y, ORDER_CARD_H, ORDER_HEAD_Y, PANEL_W, PANEL_X,
  SEED_BUY_W, SEED_HEAD_Y, SEED_ROW_H, SEED_ROWS_Y, SHOP_BTN_H, SHOP_Y,
  SLEEP_BTN, STAGE_NAMES, TOP_BAR_H, VIEW_H, VIEW_W, WELL, bedRect,
} from './config.js';
import { stageOf } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- plants

function drawPlant(ctx, cropId, stage, cx, baseY, s, time, wilted) {
  const crop = CROPS[cropId];
  const sway = Math.sin(time / 900 + cx / 40) * (wilted ? 0.02 : 0.05);
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway * (wilted ? 2 : 1));
  ctx.scale(s, s);
  const leafColor = wilted ? '#8a8a6a' : crop.leaf;
  const fruitColor = wilted ? '#9a7a6a' : crop.fruit;
  if (stage === 0) {
    // Benih: a fresh mound with three seeds.
    ellipse(ctx, 0, -2, 16, 5, '#5d3a1e');
    ellipse(ctx, -6, -5, 2.5, 2.5, '#e8dcc8');
    ellipse(ctx, 2, -6, 2.5, 2.5, '#e8dcc8');
    ellipse(ctx, 8, -4, 2.5, 2.5, '#e8dcc8');
  } else if (stage === 1) {
    // Tunas: two small leaves.
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.stroke();
    leaf(ctx, 0, -12, 12, -0.7, leafColor);
    leaf(ctx, 0, -12, 12, Math.PI + 0.7, leafColor);
  } else if (stage === 2) {
    // Muda: a small bushy plant.
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26);
    ctx.stroke();
    leaf(ctx, 0, -10, 18, -0.6, leafColor);
    leaf(ctx, 0, -10, 18, Math.PI + 0.6, leafColor);
    leaf(ctx, 0, -20, 16, -0.9, leafColor);
    leaf(ctx, 0, -20, 16, Math.PI + 0.9, leafColor);
  } else if (stage === 3) {
    drawMaturePlant(ctx, cropId, cx, 0, leafColor, fruitColor, false, time);
  } else {
    drawMaturePlant(ctx, cropId, cx, 0, leafColor, fruitColor, true, time);
  }
  ctx.restore();
}

function drawMaturePlant(ctx, cropId, cx, baseY, leafColor, fruitColor, ripe, time) {
  // Drawn at local origin (0,0) = soil line, after the caller's transform.
  if (cropId === 'wortel') {
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 4;
    for (const a of [-0.9, -0.4, 0.1, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.sin(a) * 18, -22, Math.sin(a) * 26, -34 - Math.abs(Math.cos(a)) * 6);
      ctx.stroke();
    }
    ellipse(ctx, -8, -3, 9, 6, fruitColor);
    ellipse(ctx, 8, -3, 9, 6, fruitColor);
    ellipse(ctx, 0, -2, 8, 5, '#e8590c');
    if (ripe) {
      ellipse(ctx, -14, 2, 5, 3, '#f76707');
      ellipse(ctx, 14, 2, 5, 3, '#f76707');
    }
    return;
  }
  if (cropId === 'bunga') {
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -52);
    ctx.stroke();
    leaf(ctx, 0, -24, 22, -0.7, leafColor);
    leaf(ctx, 0, -24, 22, Math.PI + 0.7, leafColor);
    // Sunflower head.
    ctx.fillStyle = '#fff3bf';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 15, -58 + Math.sin(a) * 15, 7, 4, '#ffd43b');
    }
    ellipse(ctx, 0, -58, 11, 11, '#7c4a12');
    ctx.fillStyle = '#5c3a0e';
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, -6 + i * 3, -60 + (i % 2) * 4, 1.4, 1.4, '#5c3a0e');
    }
    return;
  }
  if (cropId === 'jagung') {
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -58);
    ctx.stroke();
    leaf(ctx, 0, -18, 26, -0.8, leafColor);
    leaf(ctx, 0, -18, 26, Math.PI + 0.8, leafColor);
    leaf(ctx, 0, -38, 24, -0.6, leafColor);
    leaf(ctx, 0, -38, 24, Math.PI + 0.6, leafColor);
    // Corn cob.
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.ellipse(8, -34, 7, 16, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#69b34c';
    ctx.beginPath();
    ctx.ellipse(4, -30, 4, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (ripe) {
      ctx.fillStyle = '#fab005';
      ellipse(ctx, 10, -40, 3, 3, '#fab005');
      ellipse(ctx, 10, -32, 3, 3, '#fab005');
    }
    return;
  }
  // Cabai and tomat: bushy plants with round or cone fruits.
  ctx.strokeStyle = leafColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-14, -30);
  ctx.moveTo(0, -14);
  ctx.lineTo(14, -30);
  ctx.stroke();
  leaf(ctx, -12, -26, 18, -0.5, leafColor);
  leaf(ctx, 12, -26, 18, Math.PI + 0.5, leafColor);
  leaf(ctx, 0, -30, 20, -1.2, leafColor);
  leaf(ctx, 0, -30, 20, Math.PI + 1.2, leafColor);
  if (cropId === 'cabai') {
    ctx.fillStyle = fruitColor;
    for (const [fx, fy] of [[-12, -18], [10, -22], [0, -12]]) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + 4, fy + 10, fx + 1, fy + 14);
      ctx.quadraticCurveTo(fx - 3, fy + 8, fx, fy);
      ctx.fill();
    }
    if (!ripe) {
      ctx.fillStyle = '#69b34c';
      ellipse(ctx, 12, -10, 3, 6, '#69b34c');
    }
  } else {
    // Tomat: red round fruits.
    ctx.fillStyle = fruitColor;
    ellipse(ctx, -13, -16, 7, 7, fruitColor);
    ellipse(ctx, 11, -20, 7, 7, fruitColor);
    ellipse(ctx, 0, -10, 6, 6, fruitColor);
    if (ripe) ellipse(ctx, -4, -26, 6, 6, '#c92a2a');
    ctx.fillStyle = leafColor;
    ellipse(ctx, -13, -22, 3, 2, leafColor);
    ellipse(ctx, 11, -26, 3, 2, leafColor);
  }
}

function drawCaterpillar(ctx, x, y, time) {
  const wiggle = Math.sin(time / 160) * 2;
  ctx.fillStyle = '#66bb44';
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, x + i * 9, y + (i % 2 === 0 ? wiggle : -wiggle), 7 - i * 0.8, 6.5, i === 0 ? '#7ed957' : '#66bb44');
  }
  ctx.fillStyle = '#222';
  ellipse(ctx, x + 1, y - 2, 1.4, 1.4, '#222');
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 2, y - 6);
  ctx.lineTo(x + 5, y - 11);
  ctx.moveTo(x + 4, y - 6);
  ctx.lineTo(x + 8, y - 10);
  ctx.stroke();
}

// ---------------------------------------------------------------- panels

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) text(ctx, title, x + 14, y + 24, 'bold 17px "Trebuchet MS", sans-serif', '#6b4423');
}

function drawSeeds(ctx, state, ui) {
  panel(ctx, PANEL_X, SEED_HEAD_Y, PANEL_W, 196, 'BENIH  —  klik baris pilih (1–5)');
  for (let i = 0; i < CROP_LIST.length; i++) {
    const id = CROP_LIST[i];
    const crop = CROPS[id];
    const y = SEED_ROWS_Y + i * SEED_ROW_H;
    const selected = state.tool === 'seed' && state.selectedSeed === id;
    const hover = ui.hover.kind === 'seed' && ui.hover.index === i;
    if (selected) {
      ctx.fillStyle = '#ffe8a3';
      rr(ctx, PANEL_X + 8, y, PANEL_W - 16, SEED_ROW_H - 4, 6);
      ctx.fill();
    } else if (hover) {
      ctx.fillStyle = '#f5ecd7';
      rr(ctx, PANEL_X + 8, y, PANEL_W - 16, SEED_ROW_H - 4, 6);
      ctx.fill();
    }
    text(ctx, crop.key, PANEL_X + 18, y + 21, 'bold 15px "Trebuchet MS", sans-serif', '#8a6d3b');
    text(ctx, crop.name, PANEL_X + 40, y + 21, 'bold 15px "Trebuchet MS", sans-serif', '#333');
    text(ctx, `x${state.seeds[id]}`, PANEL_X + 190, y + 21, '15px "Trebuchet MS", sans-serif', '#555');
    text(ctx, `${crop.days} hari • jual ${crop.sell}`, PANEL_X + 240, y + 21, '13px "Trebuchet MS", sans-serif', '#888');
    const buyX = PANEL_X + PANEL_W - SEED_BUY_W - 10;
    const buyHover = ui.hover.kind === 'buy-seed' && ui.hover.index === i;
    ctx.fillStyle = buyHover ? '#40c057' : '#51cf66';
    rr(ctx, buyX, y + 3, SEED_BUY_W, SEED_ROW_H - 10, 6);
    ctx.fill();
    text(ctx, `Beli ${crop.seedPrice}`, buyX + SEED_BUY_W / 2, y + 21, 'bold 13px "Trebuchet MS", sans-serif', '#fff', 'center');
  }
}

function drawHarvest(ctx, state, ui) {
  panel(ctx, PANEL_X, HARVEST_HEAD_Y, PANEL_W, 140, 'PANEN  —  klik baris untuk jual');
  for (let i = 0; i < CROP_LIST.length; i++) {
    const id = CROP_LIST[i];
    const crop = CROPS[id];
    const y = HARVEST_ROWS_Y + i * HARVEST_ROW_H;
    const hover = ui.hover.kind === 'harvest' && ui.hover.index === i;
    if (hover && state.harvest[id] > 0) {
      ctx.fillStyle = '#f5ecd7';
      rr(ctx, PANEL_X + 8, y, PANEL_W - 16, HARVEST_ROW_H - 2, 6);
      ctx.fill();
    }
    ellipse(ctx, PANEL_X + 22, y + 11, 6, 6, crop.fruit);
    text(ctx, crop.name, PANEL_X + 38, y + 16, '15px "Trebuchet MS", sans-serif', '#333');
    text(ctx, `x${state.harvest[id]}`, PANEL_X + 190, y + 16, 'bold 15px "Trebuchet MS", sans-serif', '#333');
    text(ctx, state.harvest[id] > 0 ? `jual ${crop.sell} koin` : '—', PANEL_X + 250, y + 16, '13px "Trebuchet MS", sans-serif', '#888');
  }
}

function drawOrders(ctx, state, ui) {
  panel(ctx, PANEL_X, ORDER_HEAD_Y, PANEL_W, 164, 'PESANAN HARI INI  —  klik kartu untuk kirim');
  for (let i = 0; i < state.orders.length; i++) {
    const order = state.orders[i];
    const crop = CROPS[order.crop];
    const y = ORDER_CARDS_Y + i * ORDER_CARD_H;
    const hover = ui.hover.kind === 'order' && ui.hover.index === i;
    ctx.fillStyle = order.done ? '#d3f9d8' : hover ? '#fff3bf' : '#fffdf5';
    rr(ctx, PANEL_X + 8, y, PANEL_W - 16, ORDER_CARD_H - 6, 8);
    ctx.fill();
    ctx.strokeStyle = order.done ? '#69b34c' : '#d9c48a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ellipse(ctx, PANEL_X + 28, y + 20, 8, 8, crop.fruit);
    text(ctx, `${order.qty}x ${crop.name}`, PANEL_X + 46, y + 25, 'bold 15px "Trebuchet MS", sans-serif', '#333');
    const enough = state.harvest[order.crop] >= order.qty;
    const status = order.done ? 'Terkirim!' : enough ? 'Siap kirim' : `kurang (${state.harvest[order.crop]}/${order.qty})`;
    text(ctx, `+${order.reward} koin  •  +${order.stars} bintang`, PANEL_X + 200, y + 25, '13px "Trebuchet MS", sans-serif', '#555');
    text(ctx, status, PANEL_X + PANEL_W - 18, y + 25, 'bold 13px "Trebuchet MS", sans-serif', order.done ? '#2b8a3e' : enough ? '#2b8a3e' : '#c92a2a', 'right');
  }
}

function drawShop(ctx, state, ui) {
  const y = SHOP_Y;
  const w = (PANEL_W - 12) / 2;
  const canHover = ui.hover.kind === 'shop-can';
  ctx.fillStyle = state.hasBigCan ? '#ced4da' : canHover ? '#74c0fc' : '#4dabf7';
  rr(ctx, PANEL_X, y, w, SHOP_BTN_H, 10);
  ctx.fill();
  text(ctx, state.hasBigCan ? 'Kaleng Besar ✓' : 'Kaleng Besar — 30 koin', PANEL_X + w / 2, y + 24, 'bold 14px "Trebuchet MS", sans-serif', '#fff', 'center');
  text(ctx, state.hasBigCan ? '15 siraman' : 'dari 10 jadi 15 siraman', PANEL_X + w / 2, y + 44, '12px "Trebuchet MS", sans-serif', '#e7f5ff', 'center');
  const fx = PANEL_X + w + 12;
  const fertHover = ui.hover.kind === 'shop-fert';
  ctx.fillStyle = fertHover ? '#b197fc' : '#9775fa';
  rr(ctx, fx, y, w, SHOP_BTN_H, 10);
  ctx.fill();
  text(ctx, `Pupuk — 8 koin (punya ${state.fertilizer})`, fx + w / 2, y + 24, 'bold 14px "Trebuchet MS", sans-serif', '#fff', 'center');
  text(ctx, 'tumbuh 1 hari lebih cepat (E)', fx + w / 2, y + 44, '12px "Trebuchet MS", sans-serif', '#f3f0ff', 'center');
}

// ---------------------------------------------------------------- garden

function drawBeds(ctx, state, ui, time) {
  for (let i = 0; i < BED_COUNT; i++) {
    const r = bedRect(i);
    const bed = state.beds[i];
    const hover = ui.hover.kind === 'bed' && ui.hover.index === i;
    ctx.fillStyle = '#8a5a33';
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = '#6f4525';
    rr(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = '#5d3a1e';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 2; f++) {
      const fy = r.y + (r.h / 3) * f;
      ctx.beginPath();
      ctx.moveTo(r.x + 14, fy);
      ctx.lineTo(r.x + r.w - 14, fy);
      ctx.stroke();
    }
    if (hover) {
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
      ctx.stroke();
    }
    // Fence posts.
    ctx.fillStyle = '#a9804e';
    for (const [px, py] of [[r.x + 4, r.y + 4], [r.x + r.w - 12, r.y + 4], [r.x + 4, r.y + r.h - 12], [r.x + r.w - 12, r.y + r.h - 12]]) {
      ctx.fillRect(px, py, 8, 8);
    }
    if (bed.crop) {
      const stage = stageOf(bed.crop, bed.daysGrown);
      const scale = 0.9 + stage * 0.18;
      drawPlant(ctx, bed.crop, stage, r.x + r.w / 2, r.y + r.h - 26, scale, time, bed.wilted);
      if (bed.caterpillar) {
        drawCaterpillar(ctx, r.x + r.w - 52, r.y + r.h - 34, time);
      }
      if (bed.wilted) {
        text(ctx, `${CROPS[bed.crop].name} • LAYU — siram!`, r.x + 12, r.y + 18, 'bold 12px "Trebuchet MS", sans-serif', '#ffd43b');
      } else if (bed.watered) {
        ellipse(ctx, r.x + 20, r.y + 18, 5, 5, '#74c0fc');
        ellipse(ctx, r.x + 30, r.y + 18, 5, 5, '#74c0fc');
      } else {
        text(ctx, `${CROPS[bed.crop].name} • ${STAGE_NAMES[stage]}`, r.x + 12, r.y + 18, '12px "Trebuchet MS", sans-serif', '#e8dcc8');
      }
      if (stage === 4) {
        ctx.fillStyle = '#ffd43b';
        rr(ctx, r.x + r.w / 2 - 52, r.y + r.h - 18, 104, 16, 8);
        ctx.fill();
        text(ctx, 'SIAP PANEN', r.x + r.w / 2, r.y + r.h - 6, 'bold 11px "Trebuchet MS", sans-serif', '#5c3a0e', 'center');
      }
    } else {
      text(ctx, `Bedeng ${i + 1} — kosong`, r.x + r.w / 2, r.y + r.h / 2 + 4, '14px "Trebuchet MS", sans-serif', '#d9c48a', 'center');
    }
  }
}

function drawWell(ctx, state, ui) {
  const hover = ui.hover.kind === 'well';
  ctx.fillStyle = hover ? '#e7f5ff' : '#dde8f5';
  rr(ctx, WELL.x, WELL.y, WELL.w, WELL.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#74a9cf';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Stone well.
  ctx.fillStyle = '#868e96';
  ctx.beginPath();
  ctx.ellipse(WELL.x + 52, WELL.y + 78, 34, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#495057';
  ctx.beginPath();
  ctx.ellipse(WELL.x + 52, WELL.y + 74, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1971c2';
  ctx.beginPath();
  ctx.ellipse(WELL.x + 52, WELL.y + 74, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Roof.
  ctx.fillStyle = '#c92a2a';
  ctx.beginPath();
  ctx.moveTo(WELL.x + 12, WELL.y + 44);
  ctx.lineTo(WELL.x + 52, WELL.y + 14);
  ctx.lineTo(WELL.x + 92, WELL.y + 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#862e2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(WELL.x + 22, WELL.y + 44);
  ctx.lineTo(WELL.x + 22, WELL.y + 66);
  ctx.moveTo(WELL.x + 82, WELL.y + 44);
  ctx.lineTo(WELL.x + 82, WELL.y + 66);
  ctx.stroke();
  text(ctx, 'SUMUR', WELL.x + 52, WELL.y + 98, 'bold 13px "Trebuchet MS", sans-serif', '#3b5b7a', 'center');
  text(ctx, `klik: isi air (${state.water}/${state.waterMax})`, WELL.x + WELL.w / 2, WELL.y + 114, '10px "Trebuchet MS", sans-serif', '#555', 'center');
}

function drawSleepAndLog(ctx, state, ui) {
  const hover = ui.hover.kind === 'sleep';
  ctx.fillStyle = hover ? '#9775fa' : '#7950f2';
  rr(ctx, SLEEP_BTN.x, SLEEP_BTN.y, SLEEP_BTN.w, SLEEP_BTN.h, 10);
  ctx.fill();
  text(ctx, 'Tidur — Spasi', SLEEP_BTN.x + SLEEP_BTN.w / 2, SLEEP_BTN.y + 24, 'bold 16px "Trebuchet MS", sans-serif', '#fff', 'center');
  text(ctx, 'ganti hari, tanaman tumbuh', SLEEP_BTN.x + SLEEP_BTN.w / 2, SLEEP_BTN.y + 44, '12px "Trebuchet MS", sans-serif', '#f3f0ff', 'center');
  ctx.fillStyle = '#f8f9fa';
  rr(ctx, LOG_RECT.x, LOG_RECT.y, LOG_RECT.w, LOG_RECT.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ced4da';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, state.message, LOG_RECT.x + 12, LOG_RECT.y + 24, '12px "Trebuchet MS", sans-serif', '#333');
  for (let i = 0; i < Math.min(2, state.log.length); i++) {
    if (state.log[i] === state.message) continue;
    text(ctx, state.log[i], LOG_RECT.x + 12, LOG_RECT.y + 46 + i * 20, '12px "Trebuchet MS", sans-serif', '#888');
  }
  const toolName = state.tool === 'can' ? 'Kaleng air (Q)' : state.tool === 'fertilizer' ? 'Pupuk (E)' : state.tool === 'seed' ? `Benih ${CROPS[state.selectedSeed].name} (1–5)` : 'Tangan — panen/usir (klik)';
  text(ctx, `Alat: ${toolName}   •   P jeda   •   M suara   •   R ulang`, LOG_RECT.x + 12, LOG_RECT.y + 104, '12px "Trebuchet MS", sans-serif', '#888');
}

// ---------------------------------------------------------------- HUD

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2b6b3a';
  ctx.fillRect(0, 0, VIEW_W, TOP_BAR_H);
  ctx.fillStyle = '#245c31';
  ctx.fillRect(0, TOP_BAR_H - 4, VIEW_W, 4);
  text(ctx, GAME_TITLE, 24, 30, 'bold 26px "Trebuchet MS", sans-serif', '#fff');
  text(ctx, GAME_SUBTITLE, 24, 52, '13px "Trebuchet MS", sans-serif', '#b2f2bb');
  text(ctx, `Koin ${state.coins}`, 400, 32, 'bold 19px "Trebuchet MS", sans-serif', '#ffd43b');
  text(ctx, `Bintang ${state.stars}`, 520, 32, 'bold 19px "Trebuchet MS", sans-serif', '#fff');
  // Water gauge.
  text(ctx, 'Air', 640, 32, 'bold 15px "Trebuchet MS", sans-serif', '#b2f2bb');
  ctx.fillStyle = '#1b4332';
  rr(ctx, 676, 16, 120, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#74c0fc';
  rr(ctx, 678, 18, 116 * (state.water / state.waterMax), 16, 8);
  ctx.fill();
  text(ctx, `${state.water}/${state.waterMax}`, 804, 32, 'bold 13px "Trebuchet MS", sans-serif', '#fff');
  text(ctx, `Pupuk x${state.fertilizer}`, 868, 32, 'bold 15px "Trebuchet MS", sans-serif', '#e599f7');
  // Calendar: seven day boxes, day 7 is the storm.
  for (let d = 1; d <= DAYS_TOTAL; d++) {
    const x = CAL_X + (d - 1) * (CAL_BOX + CAL_GAP);
    const current = d === state.day;
    const past = d < state.day;
    ctx.fillStyle = current ? '#ffd43b' : past ? '#69b34c' : '#e9ecef';
    rr(ctx, x, CAL_Y, CAL_BOX, CAL_BOX, 8);
    ctx.fill();
    if (d === DAYS_TOTAL) {
      ctx.fillStyle = '#495057';
      ctx.beginPath();
      ctx.arc(x + 19, CAL_Y + 16, 9, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(x + 12, CAL_Y + 20, 7, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(x + 26, CAL_Y + 20, 7, Math.PI * 0.5, Math.PI * 1.5);
      ctx.fill();
      ctx.fillStyle = '#fab005';
      ctx.beginPath();
      ctx.moveTo(x + 19, CAL_Y + 22);
      ctx.lineTo(x + 14, CAL_Y + 32);
      ctx.lineTo(x + 19, CAL_Y + 32);
      ctx.lineTo(x + 16, CAL_Y + 38);
      ctx.lineTo(x + 24, CAL_Y + 26);
      ctx.lineTo(x + 19, CAL_Y + 26);
      ctx.closePath();
      ctx.fill();
    } else {
      text(ctx, String(d), x + CAL_BOX / 2, CAL_Y + 26, 'bold 16px "Trebuchet MS", sans-serif', current ? '#5c3a0e' : '#495057', 'center');
    }
  }
  text(ctx, 'Kalender 7 hari', CAL_X, CAL_Y + 54, '11px "Trebuchet MS", sans-serif', '#b2f2bb');
}

// ---------------------------------------------------------------- weather + fx

function drawSky(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (state.storm) {
    g.addColorStop(0, '#3b4a6b');
    g.addColorStop(1, '#5c6b8a');
  } else {
    g.addColorStop(0, '#aee2ff');
    g.addColorStop(1, '#e8f7ff');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun or storm clouds.
  if (state.storm) {
    ctx.fillStyle = '#2b3245';
    for (const [cx, cy, s] of [[200, 90, 1], [600, 70, 1.3], [1000, 100, 1.1]]) {
      ellipse(ctx, cx, cy, 70 * s, 22 * s, '#2b3245');
      ellipse(ctx, cx + 40, cy + 8, 55 * s, 18 * s, '#2b3245');
    }
    // Lightning flash.
    if (Math.sin(time / 1700) > 0.96) {
      ctx.fillStyle = 'rgba(255, 243, 176, 0.25)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  } else {
    ellipse(ctx, 1180, 80, 34, 34, '#ffd43b');
    ellipse(ctx, 1180, 80, 46, 46, 'rgba(255, 212, 59, 0.25)');
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [cx, cy, s] of [[300, 90, 1], [700, 70, 0.8]]) {
      ellipse(ctx, cx, cy, 46 * s, 14 * s, 'rgba(255,255,255,0.9)');
      ellipse(ctx, cx + 30, cy + 6, 34 * s, 11 * s, 'rgba(255,255,255,0.9)');
    }
  }
  // Grass.
  ctx.fillStyle = state.storm ? '#5a7a45' : '#7ec850';
  ctx.fillRect(0, TOP_BAR_H + 8, VIEW_W, VIEW_H - TOP_BAR_H - 8);
  ctx.fillStyle = state.storm ? '#4c6b3a' : '#74b816';
  for (let x = 0; x < VIEW_W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, VIEW_H);
    ctx.lineTo(x + 12, VIEW_H - 14);
    ctx.lineTo(x + 24, VIEW_H);
    ctx.fill();
  }
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(174, 205, 255, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = (i * 97 + Math.floor(time / 16) * 3) % (VIEW_W + 40) - 20;
    const y = (i * 173 + Math.floor(time / 9) * 5) % VIEW_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

function drawFx(ctx, state, dt) {
  for (const f of state.fx) {
    if (f.kind === 'text') {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      text(ctx, f.text, f.x, f.y, 'bold 18px "Trebuchet MS", sans-serif', f.color, 'center');
      ctx.globalAlpha = 1;
      f.y -= 34 * dt;
      f.life -= dt;
    } else if (f.kind === 'drop') {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
      ellipse(ctx, f.x, f.y, 3, 5, '#4dabf7');
      ctx.globalAlpha = 1;
      f.y += f.vy * dt;
      f.life -= dt;
    }
  }
  state.fx = state.fx.filter((f) => f.life > 0);
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.4, 1.4);
  ctx.fillStyle = '#6c757d';
  rr(ctx, -14, -10, 28, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#495057';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(28, 2);
  ctx.lineTo(28, 8);
  ctx.lineTo(12, 4);
  ctx.closePath();
  ctx.fillStyle = '#868e96';
  ctx.fill();
  ctx.stroke();
  // Handle.
  ctx.beginPath();
  ctx.arc(-14, 0, 8, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  // Rose head.
  ellipse(ctx, 30, 6, 4, 3, '#495057');
  ctx.restore();
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  rr(ctx, 340, 130, 600, 460, 16);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'BADAI BERLALU', 640, 190, 'bold 34px "Trebuchet MS", sans-serif', '#6b4423', 'center');
  text(ctx, 'Panen Sebelum Badai — hasil akhir Nara', 640, 222, '16px "Trebuchet MS", sans-serif', '#888', 'center');
  const score = state.coins + state.stars * 10;
  text(ctx, `Skor akhir: ${score}`, 640, 290, 'bold 30px "Trebuchet MS", sans-serif', '#2b8a3e', 'center');
  text(ctx, `Koin ${state.coins}  +  ${state.stars} bintang (x10)`, 640, 326, '18px "Trebuchet MS", sans-serif', '#555', 'center');
  const total = CROP_LIST.reduce((n, id) => n + state.harvest[id], 0);
  text(ctx, `Total panen di lumbung: ${total}`, 640, 366, '17px "Trebuchet MS", sans-serif', '#555', 'center');
  let y = 400;
  for (const id of CROP_LIST) {
    text(ctx, `${CROPS[id].name}: ${state.harvest[id]}`, 640, y, '15px "Trebuchet MS", sans-serif', '#333', 'center');
    y += 24;
  }
  text(ctx, 'Tekan R untuk berkebun lagi', 640, 556, 'bold 16px "Trebuchet MS", sans-serif', '#7950f2', 'center');
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 20, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'JEDA', 640, 360, 'bold 44px "Trebuchet MS", sans-serif', '#fff', 'center');
  text(ctx, 'Tekan P untuk lanjut', 640, 400, '18px "Trebuchet MS", sans-serif', '#eee', 'center');
}

// ---------------------------------------------------------------- master

export function drawGame(ctx, state, ui, time, dt) {
  drawSky(ctx, state, time);
  drawTopBar(ctx, state);
  drawBeds(ctx, state, ui, time);
  drawWell(ctx, state, ui);
  drawSleepAndLog(ctx, state, ui);
  drawSeeds(ctx, state, ui);
  drawHarvest(ctx, state, ui);
  drawOrders(ctx, state, ui);
  drawShop(ctx, state, ui);
  drawFx(ctx, state, dt);
  if (state.storm && !state.over) drawRain(ctx, time);
  if (state.fade > 0) {
    ctx.fillStyle = `rgba(12, 12, 40, ${state.fade * 0.45})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    state.fade = Math.max(0, state.fade - dt * 1.4);
  }
  // The watering can rides the cursor while it is the active tool.
  if (state.tool === 'can' && ui.mouseInside) {
    drawWateringCan(ctx, ui.mouseX + 18, ui.mouseY + 6);
  }
  if (state.over) drawOver(ctx, state);
  if (state.paused && !state.over) drawPaused(ctx);
}
