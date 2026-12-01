// KEBUN EMBUN — game state and the rules that move it.
// One file, one job: what the garden is, and what a day does to it.

import {
  BED_COUNT, BIG_CAN_PRICE, CAN_BIG, CAN_START, CROP_LIST, CROPS, DAYS_TOTAL,
  FERTILIZER_MAX, FERTILIZER_PRICE, SEED, START_COINS, START_FERTILIZER,
  STAR_VALUE,
} from './config.js';
import { mulberry32, randInt, randPick, shuffle } from './random.js';

/** Growth stage 0..4 from days grown: stage 4 exactly when the crop's days are done. */
export function stageOf(cropId, daysGrown) {
  const crop = CROPS[cropId];
  if (daysGrown >= crop.days) return 4;
  return Math.min(4, Math.floor((daysGrown / crop.days) * 5));
}

function emptyBed() {
  return {
    crop: null, daysGrown: 0, watered: false,
    wilted: false, wiltDays: 0, caterpillar: false, fertilized: false,
  };
}

export function createState() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_LIST) {
    seeds[id] = CROPS[id].startSeeds;
    harvest[id] = 0;
  }
  const state = {
    day: 1,
    coins: START_COINS,
    stars: 0,
    seeds,
    harvest,
    water: CAN_START,
    waterMax: CAN_START,
    fertilizer: START_FERTILIZER,
    hasBigCan: false,
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    orders: [],
    tool: 'can',
    selectedSeed: 'cabai',
    over: false,
    storm: false,
    paused: false,
    muted: false,
    message: 'Selamat pagi, Nara! Tanam benih, siram, dan panen sebelum badai hari ke-7.',
    log: [],
    fx: [],
    fade: 0,
    rng: mulberry32(SEED),
  };
  state.orders = makeOrders(state);
  return state;
}

export function finalScore(state) {
  return state.coins + state.stars * STAR_VALUE;
}

function say(state, text) {
  state.message = text;
  state.log.unshift(text);
  if (state.log.length > 3) state.log.length = 3;
}

/** Floating "+12" style feedback over the garden. */
export function floater(state, x, y, text, color) {
  state.fx.push({ kind: 'text', x, y, text, color: color || '#ffffff', life: 1.4 });
}

/** Water droplets over a bed. */
export function droplets(state, x, y) {
  for (let i = 0; i < 10; i++) {
    state.fx.push({
      kind: 'drop', x: x - 30 + i * 7, y: y - 10,
      vy: 90 + i * 8, life: 0.7,
    });
  }
}

// ---------------------------------------------------------------- orders

function makeOrders(state) {
  const crops = shuffle(state.rng, CROP_LIST).slice(0, 3);
  return crops.map((cropId) => {
    const qty = randInt(state.rng, 2, 4);
    const crop = CROPS[cropId];
    return {
      crop: cropId, qty,
      reward: qty * crop.sell + 5,
      stars: 1, done: false,
    };
  });
}

export function deliverOrder(state, index) {
  const order = state.orders[index];
  if (!order || order.done) return false;
  if (state.harvest[order.crop] < order.qty) {
    say(state, `Belum cukup ${CROPS[order.crop].name} — butuh ${order.qty}, baru ada ${state.harvest[order.crop]}.`);
    return false;
  }
  state.harvest[order.crop] -= order.qty;
  state.coins += order.reward;
  state.stars += order.stars;
  order.done = true;
  say(state, `Pesanan terkirim! +${order.reward} koin, +${order.stars} bintang.`);
  return true;
}

// ---------------------------------------------------------------- bed actions

export function plantBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const id = state.selectedSeed;
  if (state.seeds[id] <= 0) {
    say(state, `Benih ${CROPS[id].name} habis — beli dulu di panel benih.`);
    return false;
  }
  state.seeds[id] -= 1;
  bed.crop = id;
  bed.daysGrown = 0;
  bed.watered = false;
  bed.wilted = false;
  bed.wiltDays = 0;
  bed.caterpillar = false;
  bed.fertilized = false;
  say(state, `${CROPS[id].name} ditanam di bedeng ${bedIndex + 1}. Jangan lupa disiram!`);
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (state.water <= 0) {
    say(state, 'Kaleng kosong! Isi ulang di sumur.');
    return false;
  }
  if (bed.watered) {
    say(state, 'Bedeng ini sudah disiram hari ini.');
    return false;
  }
  state.water -= 1;
  bed.watered = true;
  if (bed.wilted) {
    bed.wilted = false;
    bed.wiltDays = 0;
    say(state, 'Tanaman layu itu segar lagi. Besok baru tumbuh.');
  }
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (stageOf(bed.crop, bed.daysGrown) < 4) {
    say(state, `${CROPS[bed.crop].name} belum siap panen — ${stageOf(bed.crop, bed.daysGrown) + 1}/5 tahap.`);
    return false;
  }
  const id = bed.crop;
  state.harvest[id] += 1;
  state.beds[bedIndex] = emptyBed();
  say(state, `Panen ${CROPS[id].name}! Jual dari panel panen atau kirim ke pesanan.`);
  return true;
}

export function shooCaterpillar(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.caterpillar) return false;
  bed.caterpillar = false;
  say(state, 'Ulat diusir! Tanaman aman hari ini.');
  return true;
}

export function applyFertilizer(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (state.fertilizer <= 0) {
    say(state, 'Pupuk habis — beli di toko.');
    return false;
  }
  if (bed.fertilized) {
    say(state, 'Bedeng ini sudah dipupuk hari ini.');
    return false;
  }
  if (stageOf(bed.crop, bed.daysGrown) >= 4) {
    say(state, 'Tanaman sudah siap panen, tidak butuh pupuk lagi.');
    return false;
  }
  state.fertilizer -= 1;
  bed.fertilized = true;
  bed.daysGrown = Math.min(CROPS[bed.crop].days, bed.daysGrown + 1);
  say(state, `Pupuk bekerja! ${CROPS[bed.crop].name} tumbuh 1 hari lebih cepat.`);
  return true;
}

// ---------------------------------------------------------------- shop

export function refillWater(state) {
  if (state.water >= state.waterMax) {
    say(state, 'Kaleng sudah penuh.');
    return false;
  }
  state.water = state.waterMax;
  say(state, `Kaleng diisi penuh di sumur (${state.waterMax} siraman).`);
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    say(state, `Koin kurang untuk benih ${crop.name} (${crop.seedPrice} koin).`);
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  say(state, `Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`);
  return true;
}

export function buyBigCan(state) {
  if (state.hasBigCan) return false;
  if (state.coins < BIG_CAN_PRICE) {
    say(state, `Kaleng besar butuh ${BIG_CAN_PRICE} koin.`);
    return false;
  }
  state.coins -= BIG_CAN_PRICE;
  state.hasBigCan = true;
  state.waterMax = CAN_BIG;
  state.water = CAN_BIG;
  say(state, 'Kaleng besar dibeli! Sekarang 15 siraman sekali isi.');
  return true;
}

export function buyFertilizer(state) {
  if (state.fertilizer >= FERTILIZER_MAX) {
    say(state, 'Pupuk sudah maksimal (5).');
    return false;
  }
  if (state.coins < FERTILIZER_PRICE) {
    say(state, `Pupuk butuh ${FERTILIZER_PRICE} koin.`);
    return false;
  }
  state.coins -= FERTILIZER_PRICE;
  state.fertilizer += 1;
  say(state, 'Beli 1 pupuk (tumbuh 1 hari lebih cepat).');
  return true;
}

export function sellHarvest(state, cropId) {
  if (state.harvest[cropId] <= 0) {
    say(state, `Tidak ada ${CROPS[cropId].name} di lumbung untuk dijual.`);
    return false;
  }
  state.harvest[cropId] -= 1;
  state.coins += CROPS[cropId].sell;
  say(state, `Jual 1 ${CROPS[cropId].name}: +${CROPS[cropId].sell} koin.`);
  return true;
}

// ---------------------------------------------------------------- the day

function spawnCaterpillars(state) {
  const planted = state.beds
    .map((bed, i) => ({ bed, i }))
    .filter(({ bed }) => bed.crop && !bed.caterpillar);
  if (planted.length === 0) return 0;
  const count = randInt(state.rng, 0, Math.min(2, planted.length));
  const picked = shuffle(state.rng, planted).slice(0, count);
  for (const { bed } of picked) bed.caterpillar = true;
  return count;
}

/** Sleep: the night passes, plants grow, a new day begins — or the storm ends it. */
export function sleep(state) {
  if (state.over) return;
  if (state.day >= DAYS_TOTAL) {
    state.over = true;
    state.fade = 1;
    say(state, `Badai tiba! Skor akhir: ${finalScore(state)} (koin ${state.coins} + ${state.stars} bintang).`);
    return;
  }
  let grew = 0;
  let wilted = 0;
  let withered = 0;
  let eaten = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.caterpillar) {
      bed.daysGrown = Math.max(0, bed.daysGrown - 1);
      bed.caterpillar = false;
      eaten += 1;
    }
    if (!bed.watered) {
      bed.wilted = true;
      bed.wiltDays += 1;
      wilted += 1;
      if (bed.wiltDays >= 2) {
        bed.crop = null;
        bed.daysGrown = 0;
        bed.wilted = false;
        bed.wiltDays = 0;
        withered += 1;
      }
    } else if (bed.wilted) {
      bed.wilted = false;
      bed.wiltDays = 0;
    } else {
      bed.daysGrown = Math.min(CROPS[bed.crop].days, bed.daysGrown + 1);
      grew += 1;
    }
    bed.watered = false;
    bed.fertilized = false;
  }
  state.day += 1;
  if (state.day >= DAYS_TOTAL) state.storm = true;
  const bugs = spawnCaterpillars(state);
  state.orders = makeOrders(state);
  state.fade = 1;
  const parts = [];
  if (grew > 0) parts.push(`${grew} tanaman tumbuh`);
  if (wilted > 0) parts.push(`${wilted} layu (tidak disiram)`);
  if (eaten > 0) parts.push(`${eaten} dimundurkan ulat`);
  if (withered > 0) parts.push(`${withered} mati kering`);
  if (bugs > 0) parts.push(`${bugs} ulat muncul`);
  const report = parts.length > 0 ? parts.join(', ') : 'kebun tenang semalam';
  if (state.day >= DAYS_TOTAL) {
    say(state, `Hari ke-7 — BADAI datang! Panen semua yang siap, lalu tidur untuk skor akhir. Semalam: ${report}.`);
  } else {
    say(state, `Hari ke-${state.day} dari 7. Semalam: ${report}. Pesanan baru di papan!`);
  }
}
