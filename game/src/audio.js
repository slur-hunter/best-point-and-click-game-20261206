// audio.js — tiny WebAudio bleeps, generated, no files, no network.
// One job: every action answers back with a sound. Silent when the
// AudioContext is unavailable; the game never depends on it.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type = 'sine', gain = 0.06, when = 0) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur);
  } catch { /* sound is garnish, never a crash */ }
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.04); },
  walk() { tone(220, 0.05, 'sine', 0.02); },
  pickup() { tone(880, 0.09, 'sine', 0.06); tone(1320, 0.12, 'sine', 0.05, 0.07); },
  talk() { tone(440, 0.08, 'triangle', 0.05); tone(550, 0.08, 'triangle', 0.04, 0.08); },
  unlock() { tone(520, 0.1, 'square', 0.04); tone(780, 0.14, 'square', 0.04, 0.1); },
  wrong() { tone(180, 0.16, 'sawtooth', 0.04); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'sine', 0.06, i * 0.12)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.05, i * 0.18)); },
};
