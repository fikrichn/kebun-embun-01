// KEBUN EMBUN — synthesized sound effects, no audio files.
// One file, one job: WebAudio beeps for every garden action.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (err) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, dur, type, vol, delay, slideTo) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  plant() {
    this.tone(520, 0.12, 'sine', 0.14);
    this.tone(780, 0.1, 'sine', 0.09, 0.07);
  }

  water() {
    this.tone(900, 0.28, 'sine', 0.08, 0, 320);
    this.tone(1200, 0.2, 'sine', 0.05, 0.05, 500);
  }

  harvest() {
    this.tone(660, 0.1, 'triangle', 0.14);
    this.tone(880, 0.1, 'triangle', 0.14, 0.08);
    this.tone(990, 0.16, 'triangle', 0.14, 0.16);
  }

  coin() {
    this.tone(1320, 0.09, 'square', 0.05);
    this.tone(1760, 0.14, 'square', 0.05, 0.07);
  }

  pop() {
    this.tone(420, 0.08, 'sine', 0.12, 0, 640);
  }

  error() {
    this.tone(160, 0.16, 'square', 0.06);
  }

  sleep() {
    this.tone(392, 0.22, 'sine', 0.1);
    this.tone(330, 0.22, 'sine', 0.1, 0.18);
    this.tone(262, 0.34, 'sine', 0.1, 0.36);
  }

  storm() {
    this.tone(90, 0.9, 'sawtooth', 0.1, 0, 55);
    this.tone(65, 1.1, 'triangle', 0.1, 0.1, 40);
  }
}
