// Sound: everything is synthesised with the Web Audio API, so the game ships no audio files.
// Music = a soft drone + a slow bell melody in D minor pentatonic; effects are short tones.

const NOTE = {
  F3: 174.61, G3: 196.0, A3: 220.0, C4: 261.63,
  D4: 293.66, F4: 349.23, G4: 392.0, A4: 440.0, C5: 523.25,
  D5: 587.33, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5, D6: 1174.66, F6: 1396.91, A6: 1760.0,
};
const MELODY = [
  'D5', 0, 'A4', 0, 'C5', 0, 'A4', 0,
  'G4', 0, 'F4', 0, 'D4', 0, 0, 0,
  'F4', 0, 'A4', 0, 'D5', 0, 'C5', 0,
  'A4', 0, 0, 0, 'D4', 0, 0, 0,
];
const PADS = [['F3', 'A3'], ['G3', 'D4'], ['F3', 'C4'], ['A3', 'D4']];
const CATCH_SCALE = ['D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'];
const STEP = 0.62; // seconds per melody step
const STORE_KEY = 'autumn-forest:muted';

export function createAudio() {
  let ctx = null;
  let master, music, sfx, echo, noiseBuf;
  let muted = false;
  let started = false;
  let held = false;      // suspended on purpose (pause / hidden tab)
  let step = 0;
  let nextT = 0;

  try { muted = localStorage.getItem(STORE_KEY) === '1'; } catch { /* storage may be unavailable */ }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch { return false; }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    music = ctx.createGain(); music.gain.value = 0.6; music.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master);
    // simple echo for the bells
    echo = ctx.createDelay(1); echo.delayTime.value = 0.43;
    const fb = ctx.createGain(); fb.gain.value = 0.36;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(music);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  /** Must be called from a click/tap handler: browsers only start audio on a user gesture. */
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended' && !held) ctx.resume().catch(() => {});
  }

  const ready = () => ctx && !muted && ctx.state === 'running';

  function tone({ f, f2, type = 'sine', at = 0, dur = 0.15, gain = 0.2, dest = sfx }) {
    const t0 = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  function bell(f, at = 0, gain = 0.14, dur = 2.2, dest = music) {
    const t0 = ctx.currentTime + at;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(dest); g.connect(echo);
    for (const [mul, amp] of [[1, 1], [2, 0.28], [3.01, 0.08]]) {
      const o = ctx.createOscillator();
      const a = ctx.createGain();
      o.frequency.value = f * mul; a.gain.value = amp;
      o.connect(a); a.connect(g);
      o.start(t0); o.stop(t0 + dur + 0.05);
    }
  }

  function pad(names, at) {
    const t0 = ctx.currentTime + at;
    for (const n of names) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = NOTE[n];
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.028, t0 + 1.6);
      g.gain.linearRampToValueAtTime(0.0001, t0 + STEP * 8 + 1.2);
      o.connect(g); g.connect(music);
      o.start(t0); o.stop(t0 + STEP * 8 + 1.3);
    }
  }

  function noise({ at = 0, dur = 0.3, gain = 0.25, freq = 1200, q = 0.8, type = 'bandpass' }) {
    const t0 = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = noiseBuf;
    flt.type = type; flt.frequency.value = freq; flt.Q.value = q;
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(sfx);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running') return;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05; // after a pause: do not replay the backlog
    while (nextT < ctx.currentTime + 0.5) {
      const at = nextT - ctx.currentTime;
      const n = MELODY[step % MELODY.length];
      if (n) bell(NOTE[n], at, 0.12);
      else if (Math.random() < 0.12) bell(NOTE[Math.random() < 0.5 ? 'A5' : 'D6'], at, 0.03, 1.6);
      if (step % 8 === 0) pad(PADS[(step / 8) % PADS.length], at);
      step++;
      nextT += STEP;
    }
  }

  function startMusic() {
    if (started || !ensure()) return;
    started = true;
    const drone = ctx.createGain(); drone.gain.value = 0.5;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    drone.connect(lp); lp.connect(music);
    for (const [f, amp] of [[73.42, 0.16], [146.83, 0.11], [220.0, 0.045], [147.6, 0.05]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f; g.gain.value = amp;
      o.connect(g); g.connect(drone); o.start();
    }
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 0.11; depth.gain.value = 0.18;
    lfo.connect(depth); depth.connect(drone.gain); lfo.start();
    nextT = ctx.currentTime + 0.15;
    setInterval(schedule, 120);
  }

  return {
    unlock,
    startMusic,
    get muted() { return muted; },
    setMuted(value) {
      muted = value;
      try { localStorage.setItem(STORE_KEY, muted ? '1' : '0'); } catch { /* ignore */ }
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.04);
    },
    /** Freeze / unfreeze all sound (pause screen, hidden tab). */
    hold(value) {
      held = value;
      if (!ctx) return;
      (value ? ctx.suspend() : ctx.resume()).catch(() => {});
    },

    tap() { if (ready()) tone({ f: 520, f2: 700, dur: 0.06, gain: 0.12, type: 'triangle' }); },
    catchLeaf(i) {
      if (!ready()) return;
      const f = NOTE[CATCH_SCALE[i % CATCH_SCALE.length]];
      tone({ f, dur: 0.13, gain: 0.2, type: 'triangle' });
      tone({ f: f * 1.5, at: 0.07, dur: 0.24, gain: 0.14 });
    },
    slot() { if (ready()) tone({ f: 1568, dur: 0.07, gain: 0.05 }); },
    sprout() { if (ready()) tone({ f: 180, f2: 430, dur: 0.26, gain: 0.1, type: 'triangle' }); },
    pick() {
      if (!ready()) return;
      tone({ f: 240, f2: 720, dur: 0.12, gain: 0.24 });
      tone({ f: 960, at: 0.1, dur: 0.2, gain: 0.13 });
    },
    nope() { if (ready()) tone({ f: 210, f2: 150, dur: 0.15, gain: 0.11, type: 'triangle' }); },
    drip() { if (ready()) tone({ f: 1100, f2: 600, dur: 0.05, gain: 0.04 }); },
    splash() {
      if (!ready()) return;
      noise({ dur: 0.32, gain: 0.3, freq: 1300 });
      tone({ f: 330, f2: 150, dur: 0.3, gain: 0.15 });
    },
    win() {
      if (!ready()) return;
      ['D4', 'A4', 'D5', 'F5', 'A5'].forEach((n, i) => bell(NOTE[n], i * 0.11, 0.2, 1.8, sfx));
    },
    star() {
      if (!ready()) return;
      ['A5', 'D6', 'F6', 'A6'].forEach((n, i) => bell(NOTE[n], i * 0.07, 0.11, 1.6, sfx));
      noise({ dur: 0.6, gain: 0.05, freq: 6500, q: 0.5, type: 'highpass' });
    },
  };
}
