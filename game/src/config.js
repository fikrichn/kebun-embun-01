// KEBUN EMBUN — Panen Sebelum Badai.
// Every tuning number lives here, so the rest of the game only reads it.

export const GAME_TITLE = 'KEBUN EMBUN';
export const GAME_SUBTITLE = 'Panen Sebelum Badai';
export const VIEW_W = 1280;
export const VIEW_H = 720;

// Fixed seed: every run plays the same orders and caterpillars.
export const SEED = 20261202;
export const DAYS_TOTAL = 7;
export const BED_COUNT = 6;

export const CAN_START = 10;
export const CAN_BIG = 15;
export const BIG_CAN_PRICE = 30;
export const FERTILIZER_PRICE = 8;
export const FERTILIZER_MAX = 5;
export const START_COINS = 40;
export const START_FERTILIZER = 1;
// One star is worth 10 coins in the final score.
export const STAR_VALUE = 10;

export const CROP_LIST = ['cabai', 'wortel', 'tomat', 'bunga', 'jagung'];

export const CROPS = {
  cabai: {
    id: 'cabai', name: 'Cabai', days: 2, sell: 12, seedPrice: 3, startSeeds: 3,
    leaf: '#2f9e44', fruit: '#e03131', key: '1',
  },
  wortel: {
    id: 'wortel', name: 'Wortel', days: 2, sell: 10, seedPrice: 2, startSeeds: 3,
    leaf: '#40a02c', fruit: '#f76707', key: '2',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', days: 3, sell: 18, seedPrice: 4, startSeeds: 2,
    leaf: '#2b8a3e', fruit: '#fa5252', key: '3',
  },
  bunga: {
    id: 'bunga', name: 'Bunga Matahari', days: 3, sell: 15, seedPrice: 3, startSeeds: 2,
    leaf: '#2f9e44', fruit: '#fab005', key: '4',
  },
  jagung: {
    id: 'jagung', name: 'Jagung', days: 4, sell: 25, seedPrice: 5, startSeeds: 1,
    leaf: '#74b816', fruit: '#ffd43b', key: '5',
  },
};

export const STAGE_NAMES = ['Benih', 'Tunas', 'Muda', 'Berbunga', 'Siap Panen'];

// ---------------------------------------------------------------- layout

export const TOP_BAR_H = 64;

export const BED_W = 240;
export const BED_H = 150;
export const BED_GAP_X = 16;
export const BED_GAP_Y = 24;
export const BED_ORIGIN_X = 32;
export const BED_ORIGIN_Y = 96;

export function bedRect(i) {
  const col = i % 3;
  const row = (i / 3) | 0;
  return {
    x: BED_ORIGIN_X + col * (BED_W + BED_GAP_X),
    y: BED_ORIGIN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export const PANEL_X = 816;
export const PANEL_W = 432;

// Seed list: header at y 84, five rows of 34 starting at y 112.
export const SEED_HEAD_Y = 84;
export const SEED_ROWS_Y = 112;
export const SEED_ROW_H = 34;
export const SEED_BUY_W = 64;

// Harvest list: header at y 296, five rows of 24 starting at y 320.
export const HARVEST_HEAD_Y = 296;
export const HARVEST_ROWS_Y = 320;
export const HARVEST_ROW_H = 24;

// Order board: header at y 452, three cards of 46 starting at y 478.
export const ORDER_HEAD_Y = 452;
export const ORDER_CARDS_Y = 478;
export const ORDER_CARD_H = 46;

// Shop: two buttons at y 632.
export const SHOP_Y = 632;
export const SHOP_BTN_H = 56;

export const WELL = { x: 40, y: 452, w: 150, h: 118 };
export const SLEEP_BTN = { x: 210, y: 478, w: 180, h: 56 };
export const LOG_RECT = { x: 410, y: 452, w: 380, h: 118 };

// Calendar: seven day boxes in the top bar, right side.
export const CAL_X = 952;
export const CAL_Y = 8;
export const CAL_BOX = 36;
export const CAL_GAP = 6;
