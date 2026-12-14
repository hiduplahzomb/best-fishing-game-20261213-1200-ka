// MOONREEL main: input, game loop, tiny WebAudio bleeps, deterministic shot mode.
import { SPOTS, BAITS, DEPTHS, WEATHERS } from './data.js';
import { newNight, fixtureState, pickFish, startFight, tickFight, landCatch, NIGHT_END } from './world.js';
import { draw, W, H } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7) || 7;
const SHOTS = { fight: 'fight', cast: 'cast', catch: 'catch', report: 'report' };

let state = SHOTS[shot] ? fixtureState(SHOTS[shot], seed) : newNight(seed);
const frozen = Boolean(SHOTS[shot]);
if (frozen) state.t = 3.25; // fixed animation phase so screenshots are deterministic

// --- tiny optional sound, never allowed to break the game ---
let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = {
  cast: () => { beep(620, 0.14, 'sine'); setTimeout(() => beep(320, 0.18), 130); },
  bite: () => { beep(880, 0.1, 'square', 0.04); setTimeout(() => beep(880, 0.1, 'square', 0.04), 140); },
  caught: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.22), i * 110)),
  snap: () => beep(140, 0.35, 'sawtooth', 0.06),
  coin: () => beep(1320, 0.09, 'triangle', 0.045),
};

function say(msg) { state.message = msg; }

function castLine() {
  if (state.phase !== 'aim') return;
  if ((state.baitStock[state.baitId] || 0) <= 0) {
    say('Out of that bait — press B and buy more at the shop.');
    state.phase = 'shop';
    return;
  }
  state.baitStock[state.baitId]--;
  const { species, kg } = pickFish(state);
  const weather = WEATHERS[state.weatherIdx];
  state.cast = { species, kg, wait: 0, biteAt: (1.4 + state.rng() * 2.6) / weather.bite };
  state.phase = 'waiting';
  state.minutes += 7;
  sfx.cast();
  say('Cast away… watch the bobber.');
}

function resolveFight(result) {
  if (result === 'caught') {
    const entry = landCatch(state);
    state.minutes += 11;
    sfx.caught();
    say(entry.record ? 'A new record for the night!' : 'Landed it!');
  } else if (result === 'snapped') {
    state.fight = null; state.phase = 'aim'; state.minutes += 9;
    sfx.snap();
    say('The line snapped! Ease off when tension hits the red.');
  } else if (result === 'escaped') {
    state.fight = null; state.phase = 'aim'; state.minutes += 9;
    say('It took all your line and vanished into the dark.');
  }
  if (state.minutes >= NIGHT_END && state.phase !== 'caught') state.phase = 'report';
}

function cycleBait(dir) {
  const i = BAITS.findIndex(b => b.id === state.baitId);
  state.baitId = BAITS[(i + dir + BAITS.length) % BAITS.length].id;
}
function cycleDepth(dir) {
  const i = DEPTHS.findIndex(d => d.id === state.depthId);
  state.depthId = DEPTHS[(i + dir + DEPTHS.length) % DEPTHS.length].id;
}
function buyBait() {
  const bait = BAITS.find(b => b.id === state.baitId);
  if (bait.price === 0) { state.baitStock[bait.id] += 4; say(`Scooped 4 free ${bait.name}.`); return; }
  if (state.coins < bait.price) { say(`Not enough coins for ${bait.name} (${bait.price} coins).`); return; }
  state.coins -= bait.price;
  state.baitStock[bait.id] += 1;
  sfx.coin();
  say(`Bought 1 ${bait.name} for ${bait.price} coins.`);
}

let holding = false;
function press() {
  if (frozen) return;
  if (state.phase === 'aim') castLine();
  else if (state.phase === 'caught') {
    state.phase = state.minutes >= NIGHT_END ? 'report' : 'aim';
    say('Pick a spot (1–6), a depth (↑↓), then SPACE to cast.');
  } else if (state.phase === 'shop') { state.phase = 'aim'; castLine(); }
  else if (state.phase === 'report') { state = newNight(seed + Math.floor(Math.random() * 999)); }
}
function onKey(e, down) {
  if (frozen) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'spacebar') { e.preventDefault(); holding = down; if (down && !e.repeat) press(); return; }
  if (!down) return;
  if (k >= '1' && k <= '6') {
    state.spotId = SPOTS[Number(k) - 1].id;
    if (state.phase === 'aim') say(`${SPOTS[Number(k) - 1].name} — SPACE to cast.`);
  } else if (k === 'arrowup') { e.preventDefault(); cycleDepth(-1); }
  else if (k === 'arrowdown') { e.preventDefault(); cycleDepth(1); }
  else if (k === 'a') cycleBait(-1);
  else if (k === 'd') cycleBait(1);
  else if (k === 'b') {
    if (state.phase === 'shop') state.phase = 'aim';
    else if (state.phase === 'aim' || state.phase === 'caught') state.phase = 'shop';
  } else if (k === 'enter' && state.phase === 'shop') buyBait();
  else if (k === 'r') { state = newNight(seed + Math.floor(Math.random() * 999)); holding = false; }
}
window.addEventListener('keydown', e => onKey(e, true));
window.addEventListener('keyup', e => onKey(e, false));
canvas.addEventListener('mousedown', () => { holding = true; press(); });
window.addEventListener('mouseup', () => { holding = false; });
canvas.addEventListener('touchstart', e => { e.preventDefault(); holding = true; press(); }, { passive: false });
canvas.addEventListener('touchend', () => { holding = false; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    state.t += dt;
    if (state.phase !== 'report') {
      state.minutes += dt * 0.55; // a full night in roughly fifteen real minutes
      state.weatherTimer += dt;
      if (state.weatherTimer > 75) {
        state.weatherTimer = 0;
        state.weatherIdx = (state.weatherIdx + 1 + Math.floor(state.rng() * (WEATHERS.length - 1))) % WEATHERS.length;
        say(`Weather shifts: ${WEATHERS[state.weatherIdx].name}. ${WEATHERS[state.weatherIdx].note}.`);
      }
      if (state.minutes >= NIGHT_END && state.phase === 'aim') state.phase = 'report';
    }
    if (state.phase === 'waiting' && state.cast) {
      state.cast.wait += dt;
      if (state.cast.wait >= state.cast.biteAt) {
        const { species, kg } = state.cast;
        state.cast = null;
        sfx.bite();
        startFight(state, species, kg);
        say(`Hooked a ${species.name}! Hold to reel, release in the red!`);
      }
    } else if (state.phase === 'fight') {
      const result = tickFight(state, dt, holding);
      if (result) resolveFight(result);
    }
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
