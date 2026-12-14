// MOONREEL world: deterministic RNG, night state, catch/fight logic, shot fixtures.
import { SPECIES, SPOTS, BAITS, DEPTHS, WEATHERS, RARITY, speciesById, spotById, baitById } from './data.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 7;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const NIGHT_START = 20 * 60;       // 20:00
export const NIGHT_END = 28 * 60;         // 04:00 next day
export function clockLabel(mins) {
  const m = ((Math.floor(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60), mm = m % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
}

export function newNight(seed = 7) {
  const rng = makeRng(seed);
  return {
    seed, rng, t: 0,
    phase: 'aim',            // aim | waiting | fight | caught | shop | report
    prevPhase: 'aim',
    spotId: 'pier', depthId: 'surface', baitId: 'worm',
    coins: 320, reelLevel: 1,
    baitStock: Object.fromEntries(BAITS.map(b => [b.id, b.stock])),
    minutes: NIGHT_START,
    weatherIdx: 0, weatherTimer: 0,
    log: [],                 // {speciesId, kg, coins, spotId, depthId, baitId, clock, record}
    records: {},             // speciesId -> best kg
    discovered: new Set(),
    cast: null,              // {species, kg, wait, biteAt}
    fight: null,             // see startFight
    lastCatch: null,
    message: 'Pick a spot (1–6), a depth (↑↓), then SPACE to cast.',
    messageTimer: 0,
    splashSeed: Math.floor(rng() * 1e9),
  };
}

export function totals(state) {
  const kg = state.log.reduce((s, e) => s + e.kg, 0);
  const coins = state.log.reduce((s, e) => s + e.coins, 0);
  const biggest = state.log.reduce((best, e) => (!best || e.kg > best.kg ? e : best), null);
  return { count: state.log.length, kg, coins, biggest, species: state.discovered.size };
}

export function nightGrade(state) {
  const t = totals(state);
  const score = t.coins + t.kg * 22 + t.species * 260;
  if (score >= 9500) return 'S';
  if (score >= 6500) return 'A';
  if (score >= 3800) return 'B';
  if (score >= 1800) return 'C';
  return 'D';
}

// Weighted pick: spot + depth + bait all bend the odds, rarity sets the base.
export function pickFish(state) {
  const rng = state.rng;
  const weather = WEATHERS[state.weatherIdx];
  let pool = SPECIES.map(sp => {
    let w = RARITY[sp.rarity].weight;
    if (sp.spots.includes(state.spotId)) w *= 3.2; else w *= 0.12;
    if (sp.depth === state.depthId) w *= 3.0; else w *= 0.25;
    const bait = baitById(state.baitId);
    if (bait && bait.lure === sp.depth) w *= 1.7;
    if (state.baitId === 'chum' && (sp.rarity === 'epic' || sp.rarity === 'legendary')) w *= 4;
    if (state.baitId === 'glow' && sp.depth === 'deep') w *= 2.2;
    if (state.baitId === 'fly' && sp.id === 'koi') w *= 5;
    w *= weather.bite;
    return { sp, w };
  });
  const total = pool.reduce((s, p) => s + p.w, 0);
  let roll = rng() * total;
  let chosen = pool[0].sp;
  for (const p of pool) { roll -= p.w; if (roll <= 0) { chosen = p.sp; break; } }
  // Weight skews small; a lucky roll makes a trophy.
  const [lo, hi] = chosen.kg;
  const kg = +(lo + (hi - lo) * Math.pow(rng(), 1.6)).toFixed(1);
  return { species: chosen, kg: Math.max(0.1, kg) };
}

export function startFight(state, species, kg) {
  const f = species.fight;
  state.fight = {
    species, kg,
    tension: 38,               // 0..100, line snaps at 100
    stamina: 100,              // fish stamina %
    distance: 26 + f * 3,      // metres of line out
    pattern: 'run',            // run | dive | leap | rest
    patternTimer: 2.2,
    leap: 0,                   // 0..1 leap arc progress
    reeling: false,
    dangerTime: 0,
  };
  state.phase = 'fight';
}

// One fight tick. Returns 'caught' | 'snapped' | 'escaped' | null.
export function tickFight(state, dt, reeling) {
  const ft = state.fight;
  if (!ft) return null;
  const f = ft.species.fight;
  const reelFactor = [1, 1, 0.8, 0.6][state.reelLevel] || 1;
  ft.reeling = reeling;
  ft.patternTimer -= dt;
  if (ft.patternTimer <= 0) {
    const patterns = ft.stamina < 30
      ? ['rest', 'run', 'dive', 'rest']
      : ['run', 'dive', 'leap', 'run', 'leap', 'dive'];
    ft.pattern = patterns[Math.floor(state.rng() * patterns.length)];
    ft.patternTimer = 1.6 + state.rng() * 1.8;
    if (ft.pattern === 'leap') ft.leap = 0.0001;
  }
  if (ft.leap > 0) { ft.leap += dt / 1.15; if (ft.leap >= 1) ft.leap = 0; }

  const pull = { run: 1.0, dive: 1.35, leap: 1.15, rest: 0.35 }[ft.pattern];
  const strength = (0.35 + ft.stamina / 130) * f;
  if (reeling) {
    // Hauling in: distance shrinks, tension climbs — harder while the fish runs.
    ft.distance -= dt * Math.max(0.6, 4.6 - f * 0.32) * (ft.pattern === 'rest' ? 1.5 : 1);
    ft.tension += dt * (7 + strength * 2.6) * pull * reelFactor;
    ft.stamina -= dt * (3.2 + (ft.tension > 55 && ft.tension < 82 ? 3.4 : 0));
  } else {
    // Giving line: tension bleeds off, fish recovers a little and takes line.
    ft.tension -= dt * 26;
    ft.distance += dt * pull * (0.7 + f * 0.14) * (ft.stamina / 100);
    ft.stamina += dt * 1.1;
  }
  ft.tension = Math.max(4, Math.min(100, ft.tension));
  ft.stamina = Math.max(0, Math.min(100, ft.stamina));
  ft.distance = Math.max(0, Math.min(90, ft.distance));
  if (ft.tension >= 99.5) { ft.dangerTime += dt; if (ft.dangerTime > 0.45) return 'snapped'; }
  else ft.dangerTime = Math.max(0, ft.dangerTime - dt);
  if (ft.distance >= 89) return 'escaped';
  if (ft.distance <= 0.5 || (ft.stamina <= 0 && ft.distance < 14)) return 'caught';
  return null;
}

export function landCatch(state) {
  const ft = state.fight;
  const sp = ft.species;
  const coins = Math.round(ft.kg * sp.price * (RARITY[sp.rarity].weight < 7 ? 1.25 : 1));
  const prevBest = state.records[sp.id] || 0;
  const entry = {
    speciesId: sp.id, kg: ft.kg, coins,
    spotId: state.spotId, depthId: state.depthId, baitId: state.baitId,
    clock: clockLabel(state.minutes), record: ft.kg > prevBest,
    newSpecies: !state.discovered.has(sp.id),
  };
  if (entry.record) state.records[sp.id] = ft.kg;
  state.discovered.add(sp.id);
  state.log.push(entry);
  state.coins += coins;
  state.lastCatch = entry;
  state.fight = null;
  state.phase = 'caught';
  return entry;
}

// ---- Deterministic fixtures for the four judge screenshots (?shot=...&seed=7) ----

function fixtureLog(state, rows) {
  for (const [speciesId, kg, spotId, depthId, baitId, clock] of rows) {
    const sp = speciesById(speciesId);
    const coins = Math.round(kg * sp.price * (RARITY[sp.rarity].weight < 7 ? 1.25 : 1));
    const record = kg > (state.records[speciesId] || 0);
    if (record) state.records[speciesId] = kg;
    state.discovered.add(speciesId);
    state.log.push({ speciesId, kg, coins, spotId, depthId, baitId, clock, record, newSpecies: false });
  }
}

export function fixtureState(shot, seed = 7) {
  const s = newNight(seed);
  if (shot === 'fight') {
    s.spotId = 'abyss'; s.depthId = 'deep'; s.baitId = 'glow';
    s.minutes = 25 * 60 + 42; s.weatherIdx = 4; s.coins = 1240; s.reelLevel = 2;
    fixtureLog(s, [
      ['mackerel', 1.2, 'pier', 'surface', 'worm', '8:24 PM'],
      ['snapper', 2.9, 'mouth', 'mid', 'shrimp', '9:07 PM'],
      ['bream', 1.6, 'reef', 'mid', 'shrimp', '9:41 PM'],
      ['tuna', 11.4, 'abyss', 'mid', 'squid', '10:18 PM'],
      ['grouper', 5.8, 'wreck', 'deep', 'crab', '11:02 PM'],
      ['koi', 2.4, 'mangrove', 'surface', 'fly', '11:37 PM'],
      ['amberjack', 8.6, 'reef', 'mid', 'lure', '12:15 AM'],
      ['lanternfish', 1.9, 'abyss', 'deep', 'glow', '12:49 AM'],
      ['trevally', 15.2, 'mouth', 'mid', 'lure', '1:11 AM'],
      ['mahi', 9.8, 'abyss', 'surface', 'lure', '1:26 AM'],
      ['ray', 18.4, 'wreck', 'deep', 'glow', '1:38 AM'],
    ]);
    const lev = speciesById('leviathan');
    s.fight = { species: lev, kg: 42.6, tension: 87, stamina: 34, distance: 18,
                pattern: 'leap', patternTimer: 1, leap: 0.52, reeling: false, dangerTime: 0 };
    s.phase = 'fight';
    return s;
  }
  if (shot === 'cast') {
    s.spotId = 'wreck'; s.depthId = 'deep'; s.baitId = 'glow';
    s.minutes = 22 * 60 + 16; s.weatherIdx = 1; s.coins = 865;
    fixtureLog(s, [
      ['mackerel', 1.2, 'pier', 'surface', 'worm', '8:24 PM'],
      ['snapper', 2.9, 'mouth', 'mid', 'shrimp', '9:07 PM'],
      ['bream', 1.6, 'reef', 'mid', 'shrimp', '9:41 PM'],
      ['eel', 0.9, 'mangrove', 'mid', 'shrimp', '10:02 PM'],
    ]);
    s.phase = 'shop';
    return s;
  }
  if (shot === 'catch') {
    s.spotId = 'wreck'; s.depthId = 'deep'; s.baitId = 'glow';
    s.minutes = 25 * 60 + 38; s.weatherIdx = 1; s.coins = 2105; s.reelLevel = 2;
    fixtureLog(s, [
      ['mackerel', 1.2, 'pier', 'surface', 'worm', '8:24 PM'],
      ['snapper', 2.9, 'mouth', 'mid', 'shrimp', '9:07 PM'],
      ['bream', 1.6, 'reef', 'mid', 'shrimp', '9:41 PM'],
      ['tuna', 11.4, 'abyss', 'mid', 'squid', '10:18 PM'],
      ['grouper', 5.8, 'wreck', 'deep', 'crab', '11:02 PM'],
      ['koi', 2.4, 'mangrove', 'surface', 'fly', '11:37 PM'],
      ['amberjack', 8.6, 'reef', 'mid', 'lure', '12:15 AM'],
      ['ray', 18.4, 'wreck', 'deep', 'glow', '1:38 AM'],
    ]);
    s.lastCatch = s.log[s.log.length - 1];
    s.phase = 'caught';
    return s;
  }
  if (shot === 'report') {
    s.minutes = NIGHT_END; s.weatherIdx = 0; s.coins = 4820; s.reelLevel = 2;
    fixtureLog(s, [
      ['sardine', 0.5, 'pier', 'surface', 'crumb', '8:09 PM'],
      ['mackerel', 1.2, 'pier', 'surface', 'worm', '8:24 PM'],
      ['anchovy', 0.3, 'pier', 'surface', 'crumb', '8:37 PM'],
      ['mackerel', 0.9, 'pier', 'surface', 'worm', '8:52 PM'],
      ['snapper', 2.9, 'mouth', 'mid', 'shrimp', '9:07 PM'],
      ['bream', 1.6, 'reef', 'mid', 'shrimp', '9:41 PM'],
      ['eel', 0.9, 'mangrove', 'mid', 'shrimp', '10:02 PM'],
      ['tuna', 11.4, 'abyss', 'mid', 'squid', '10:18 PM'],
      ['snapper', 2.2, 'mouth', 'mid', 'shrimp', '10:44 PM'],
      ['grouper', 5.8, 'wreck', 'deep', 'crab', '11:02 PM'],
      ['koi', 2.4, 'mangrove', 'surface', 'fly', '11:37 PM'],
      ['bream', 1.3, 'reef', 'mid', 'shrimp', '11:58 PM'],
      ['amberjack', 8.6, 'reef', 'mid', 'lure', '12:15 AM'],
      ['lanternfish', 1.9, 'abyss', 'deep', 'glow', '12:49 AM'],
      ['trevally', 15.2, 'mouth', 'mid', 'lure', '1:11 AM'],
      ['mahi', 9.8, 'abyss', 'surface', 'lure', '1:26 AM'],
      ['ray', 18.4, 'wreck', 'deep', 'glow', '1:38 AM'],
      ['moray', 3.7, 'wreck', 'deep', 'crab', '2:04 AM'],
      ['tuna', 9.1, 'abyss', 'mid', 'squid', '2:31 AM'],
      ['grouper', 4.6, 'reef', 'deep', 'crab', '2:57 AM'],
      ['sturgeon', 24.8, 'wreck', 'deep', 'chum', '3:22 AM'],
      ['mackerel', 1.1, 'pier', 'surface', 'worm', '3:44 AM'],
      ['sardine', 0.4, 'pier', 'surface', 'crumb', '3:56 AM'],
    ]);
    s.phase = 'report';
    return s;
  }
  return s;
}

export { SPOTS, BAITS, DEPTHS, speciesById, spotById, baitById };
