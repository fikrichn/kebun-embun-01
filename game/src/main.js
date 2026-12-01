// KEBUN EMBUN — boot and game loop.
// One file, one job: start the canvas, wire input, paint every frame.

import { createState } from './state.js';
import { drawGame } from './render.js';
import { attachInput, createUi } from './input.js';
import { Sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const holder = { state: createState() };
const ui = createUi();
const sfx = new Sfx();

attachInput(canvas, holder, ui, sfx);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  // Screenshot mode: the canvas fills the frame, no page chrome.
  document.body.classList.add('shot');
  applyShot(holder.state, shot, ui);
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  drawGame(ctx, holder.state, ui, now, dt);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
