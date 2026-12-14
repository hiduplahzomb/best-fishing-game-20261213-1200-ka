// MOONREEL renderer: canvas 2D only, no assets. Every scene is drawn from live state.
import { SPECIES, SPOTS, BAITS, DEPTHS, WEATHERS, RARITY, speciesById, spotById, baitById, depthById } from './data.js';
import { totals, nightGrade, clockLabel, makeRng } from './world.js';

export const W = 1280, H = 720;
const INK = '#eef7f5', MUT = '#9fc3cf', GOLD = '#ffd166', CORAL = '#ff7a66', TEAL = '#7fe7dc';
const PANEL = 'rgba(5,28,44,0.92)', EDGE = '#1e5a74';
const FONT = '"Segoe UI", Arial, sans-serif';
const BLACK = '"Arial Black", "Segoe UI", Arial, sans-serif';

const stars = (() => { const r = makeRng(99); return Array.from({ length: 170 }, () => [r() * W, r() * 400, 0.6 + r() * 1.7, 0.35 + r() * 0.65]); })();

function rr(c, x, y, w, h, r = 14) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, edge = EDGE) {
  rr(c, x, y, w, h); c.fillStyle = PANEL; c.fill();
  c.strokeStyle = edge; c.lineWidth = 2; c.stroke();
}
function txt(c, s, x, y, size, color = INK, align = 'left', font = FONT, weight = '700') {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y + size * 0.36);
}
function chip(c, x, y, w, label, value, color = GOLD) {
  rr(c, x, y, w, 40, 10); c.fillStyle = 'rgba(10,48,70,0.9)'; c.fill();
  c.strokeStyle = EDGE; c.lineWidth = 1.5; c.stroke();
  txt(c, label, x + 12, y + 20, 13, MUT);
  txt(c, value, x + w - 12, y + 21, 19, color, 'right');
}
const fmt = n => n.toLocaleString('en-US');

// ---------- scenery ----------
function background(c, t, dim = 0) {
  const sky = c.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#041a2e'); sky.addColorStop(0.55, '#0a3350'); sky.addColorStop(1, '#12607a');
  c.fillStyle = sky; c.fillRect(0, 0, W, 470);
  for (const [x, y, r, a] of stars) { c.globalAlpha = a * (0.75 + 0.25 * Math.sin(t * 2 + x)); c.fillStyle = '#dff4ff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  // moon + glow
  const mx = 1052, my = 118;
  const glow = c.createRadialGradient(mx, my, 40, mx, my, 210);
  glow.addColorStop(0, 'rgba(255,233,168,0.5)'); glow.addColorStop(1, 'rgba(255,233,168,0)');
  c.fillStyle = glow; c.fillRect(mx - 220, my - 220, 440, 440);
  c.fillStyle = '#ffeec2'; c.beginPath(); c.arc(mx, my, 62, 0, 7); c.fill();
  c.fillStyle = 'rgba(214,186,130,0.55)';
  for (const [dx, dy, r] of [[-22, -14, 13], [18, 22, 10], [30, -28, 8], [-8, 34, 7]]) { c.beginPath(); c.arc(mx + dx, my + dy, r, 0, 7); c.fill(); }
  // clouds
  c.fillStyle = 'rgba(16,58,84,0.75)';
  for (const [x, y, s] of [[210, 92, 1], [560, 64, 0.8], [820, 150, 0.7], [120, 190, 0.65]]) {
    for (const [dx, dy, r] of [[0, 0, 42], [44, 6, 32], [-46, 8, 30], [8, -14, 30]]) {
      c.beginPath(); c.ellipse(x + dx * s + Math.sin(t * 0.12 + x) * 6, y + dy * s, r * s * 1.5, r * s * 0.52, 0, 0, 7); c.fill();
    }
  }
  // distant headland + harbor lights
  c.fillStyle = '#07263c';
  c.beginPath(); c.moveTo(0, 470); c.lineTo(0, 408); c.quadraticCurveTo(180, 356, 360, 402);
  c.quadraticCurveTo(520, 438, 700, 420); c.quadraticCurveTo(940, 392, 1120, 424); c.lineTo(1280, 440); c.lineTo(1280, 470); c.closePath(); c.fill();
  const r = makeRng(41);
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = 414 + r() * 44;
    c.globalAlpha = 0.5 + r() * 0.5; c.fillStyle = r() > 0.4 ? '#ffd98a' : '#aee9ff';
    c.fillRect(x, y, 3, 3);
  }
  c.globalAlpha = 1;
  // lighthouse, far right
  c.fillStyle = '#0b3049'; c.fillRect(1216, 348, 26, 96);
  c.fillStyle = '#e8f4f6'; c.fillRect(1216, 372, 26, 12); c.fillRect(1216, 400, 26, 12);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(1229, 340, 9, 0, 7); c.fill();
  const beam = c.createLinearGradient(1229, 340, 940, 300);
  beam.addColorStop(0, 'rgba(255,233,168,0.30)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(1229, 340); c.lineTo(930, 268); c.lineTo(930, 352); c.closePath(); c.fill();
  // water
  const sea = c.createLinearGradient(0, 462, 0, H);
  sea.addColorStop(0, '#0e5a74'); sea.addColorStop(0.35, '#093d5c'); sea.addColorStop(1, '#041e33');
  c.fillStyle = sea; c.fillRect(0, 462, W, H - 462);
  // moon glitter path
  const r2 = makeRng(7);
  for (let i = 0; i < 90; i++) {
    const y = 470 + r2() * 235, spread = 26 + (y - 462) * 0.55;
    const x = mx + (r2() - 0.5) * 2 * spread + Math.sin(t * 2.2 + i) * 5;
    c.globalAlpha = 0.16 + r2() * 0.4; c.fillStyle = '#ffe9a8';
    c.fillRect(x, y, 8 + r2() * 30, 2.4);
  }
  c.globalAlpha = 1;
  // wave strokes
  c.strokeStyle = 'rgba(127,231,220,0.35)'; c.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 492 + row * 46;
    c.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + row * 1.7) * 3.4;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
  }
  if (dim > 0) { c.fillStyle = `rgba(3,16,28,${dim})`; c.fillRect(0, 0, W, H); }
}

function pierAndFisher(c, t, rodBend = 0.4) {
  // pier deck, bottom-left foreground
  c.fillStyle = '#2b1d16';
  c.beginPath(); c.moveTo(0, 720); c.lineTo(0, 512); c.lineTo(330, 488); c.lineTo(430, 720); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,209,102,0.16)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(6, 530 + i * 28); c.lineTo(338 + i * 13, 506 + i * 28); c.stroke(); }
  for (const x of [58, 168, 282]) { c.fillStyle = '#1c120c'; c.fillRect(x, 500, 16, 120); }
  // lanterns
  for (const [x, y] of [[66, 448], [300, 430]]) {
    c.strokeStyle = '#120b07'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 66); c.lineTo(x, y); c.stroke();
    const g = c.createRadialGradient(x, y, 2, x, y, 58);
    g.addColorStop(0, 'rgba(255,190,90,0.85)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120);
    c.fillStyle = '#ffcf87'; rr(c, x - 9, y - 13, 18, 26, 5); c.fill();
    c.strokeStyle = '#120b07'; c.lineWidth = 2.5; rr(c, x - 9, y - 13, 18, 26, 5); c.stroke();
  }
  // fisher silhouette at (196, ~500)
  const fx = 196, fy = 500;
  c.strokeStyle = '#0a141f'; c.fillStyle = '#0a141f'; c.lineCap = 'round';
  c.lineWidth = 15; c.beginPath(); c.moveTo(fx, fy - 58); c.lineTo(fx - 4, fy - 6); c.stroke();          // legs
  c.beginPath(); c.moveTo(fx, fy - 58); c.lineTo(fx + 20, fy - 4); c.stroke();
  c.lineWidth = 19; c.beginPath(); c.moveTo(fx - 2, fy - 112); c.lineTo(fx + 2, fy - 56); c.stroke();    // torso
  c.beginPath(); c.arc(fx + 3, fy - 130, 15, 0, 7); c.fill();                                              // head
  c.fillRect(fx - 17, fy - 140, 42, 7);                                                                     // hat brim
  c.fillRect(fx - 8, fy - 152, 24, 13);                                                                     // hat top
  c.lineWidth = 11; c.beginPath(); c.moveTo(fx + 4, fy - 104); c.lineTo(fx + 44, fy - 88); c.stroke();     // arms
  c.beginPath(); c.moveTo(fx + 4, fy - 96); c.lineTo(fx + 58, fy - 104); c.stroke();
  // rod, bending toward the fish
  const gripX = fx + 52, gripY = fy - 102;
  const tipX = 368, tipY = 330 + rodBend * 46;
  c.strokeStyle = '#3a2417'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(gripX - 26, gripY + 16);
  c.quadraticCurveTo(320, 372 + rodBend * 30, tipX, tipY); c.stroke();
  c.strokeStyle = 'rgba(255,209,102,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(gripX - 26, gripY + 13);
  c.quadraticCurveTo(320, 369 + rodBend * 30, tipX, tipY - 2); c.stroke();
  // reel
  c.fillStyle = GOLD; c.beginPath(); c.arc(gripX + 4, gripY + 12, 10, 0, 7); c.fill();
  c.fillStyle = '#0a141f'; c.beginPath(); c.arc(gripX + 4, gripY + 12, 4.5, 0, 7); c.fill();
  return { tipX, tipY };
}

// ---------- fish ----------
export function drawFish(c, x, y, len, angle, sp, flip = 1) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1);
  const L = len, Hh = sp.shape === 'eel' ? L * 0.13 : sp.shape === 'ray' ? L * 0.52 : L * 0.36;
  const body = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  body.addColorStop(0, sp.color); body.addColorStop(0.55, sp.color); body.addColorStop(1, '#e8f6f4');
  if (sp.shape === 'ray') {
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(L * 0.5, 0);
    c.quadraticCurveTo(L * 0.12, -Hh * 0.34, -L * 0.3, -Hh * 0.66);
    c.quadraticCurveTo(-L * 0.18, -Hh * 0.18, -L * 0.4, 0);
    c.quadraticCurveTo(-L * 0.18, Hh * 0.18, -L * 0.3, Hh * 0.66);
    c.quadraticCurveTo(L * 0.12, Hh * 0.34, L * 0.5, 0);
    c.fill();
    c.strokeStyle = sp.accent; c.lineWidth = Math.max(2, L * 0.012);
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(L * 0.34, s * Hh * 0.06);
      c.quadraticCurveTo(0, s * Hh * 0.34, -L * 0.3, s * Hh * 0.2); c.stroke();
    }
    // long tail
    c.strokeStyle = sp.color; c.lineWidth = Math.max(2.5, L * 0.014);
    c.beginPath(); c.moveTo(-L * 0.4, 0); c.quadraticCurveTo(-L * 0.58, Hh * 0.26, -L * 0.74, Hh * 0.1); c.stroke();
    // glowing spots
    c.fillStyle = sp.accent;
    const r = makeRng(sp.id.length * 13 + 5);
    for (let i = 0; i < 16; i++) { c.globalAlpha = 0.5 + r() * 0.5; c.beginPath(); c.arc((r() - 0.35) * L * 0.7, (r() - 0.5) * Hh * 0.62, 2 + r() * L * 0.012, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  } else {
    // tail fin
    c.fillStyle = sp.accent;
    c.beginPath();
    c.moveTo(-L * 0.42, 0); c.lineTo(-L * 0.62, -Hh * 0.52); c.lineTo(-L * 0.54, 0); c.lineTo(-L * 0.62, Hh * 0.52);
    c.closePath(); c.fill();
    // body
    c.fillStyle = body;
    c.beginPath();
    c.moveTo(L * 0.5, 0);
    c.quadraticCurveTo(L * 0.18, -Hh * 0.58, -L * 0.2, -Hh * 0.34);
    c.quadraticCurveTo(-L * 0.44, -Hh * 0.12, -L * 0.46, 0);
    c.quadraticCurveTo(-L * 0.44, Hh * 0.12, -L * 0.2, Hh * 0.34);
    c.quadraticCurveTo(L * 0.18, Hh * 0.58, L * 0.5, 0);
    c.fill();
    // dorsal fin / leviathan spikes
    c.fillStyle = sp.accent;
    if (sp.shape === 'leviathan') {
      for (let i = 0; i < 7; i++) {
        const sx = L * 0.3 - i * L * 0.105, sy = -Hh * (0.5 - Math.abs(i - 2.4) * 0.055);
        c.beginPath(); c.moveTo(sx - L * 0.035, sy + Hh * 0.1); c.lineTo(sx, sy - Hh * 0.34); c.lineTo(sx + L * 0.04, sy + Hh * 0.1); c.closePath(); c.fill();
      }
      // horn + jaw teeth
      c.beginPath(); c.moveTo(L * 0.34, -Hh * 0.32); c.lineTo(L * 0.5, -Hh * 0.56); c.lineTo(L * 0.43, -Hh * 0.18); c.closePath(); c.fill();
      c.fillStyle = '#fff8e6';
      for (let i = 0; i < 6; i++) {
        const tx = L * 0.47 - i * L * 0.045;
        c.beginPath(); c.moveTo(tx, Hh * 0.1); c.lineTo(tx - L * 0.016, Hh * 0.1); c.lineTo(tx - L * 0.008, Hh * 0.24); c.closePath(); c.fill();
      }
    } else if (sp.shape !== 'eel') {
      c.beginPath();
      c.moveTo(L * 0.12, -Hh * 0.44); c.quadraticCurveTo(-L * 0.08, -Hh * 0.78, -L * 0.26, -Hh * 0.36);
      c.quadraticCurveTo(-L * 0.05, -Hh * 0.3, L * 0.12, -Hh * 0.44); c.fill();
    }
    // pectoral fin
    c.globalAlpha = 0.9;
    c.beginPath(); c.moveTo(L * 0.16, Hh * 0.16);
    c.quadraticCurveTo(-L * 0.02, Hh * 0.62, -L * 0.14, Hh * 0.5);
    c.quadraticCurveTo(L * 0.02, Hh * 0.2, L * 0.16, Hh * 0.16); c.fill();
    c.globalAlpha = 1;
    // saw
    if (sp.shape === 'saw') {
      c.fillStyle = sp.accent; c.fillRect(L * 0.48, -L * 0.014, L * 0.34, L * 0.028);
      for (let i = 0; i < 9; i++) {
        const tx = L * 0.52 + i * L * 0.034;
        c.beginPath(); c.moveTo(tx, -L * 0.014); c.lineTo(tx + L * 0.012, -L * 0.05); c.lineTo(tx + L * 0.024, -L * 0.014); c.fill();
        c.beginPath(); c.moveTo(tx, L * 0.014); c.lineTo(tx + L * 0.012, L * 0.05); c.lineTo(tx + L * 0.024, L * 0.014); c.fill();
      }
    }
    // stripes / spots
    c.save();
    c.beginPath();
    c.moveTo(L * 0.5, 0);
    c.quadraticCurveTo(L * 0.18, -Hh * 0.58, -L * 0.2, -Hh * 0.34);
    c.quadraticCurveTo(-L * 0.46, 0, -L * 0.2, Hh * 0.34);
    c.quadraticCurveTo(L * 0.18, Hh * 0.58, L * 0.5, 0);
    c.clip();
    c.strokeStyle = sp.accent; c.globalAlpha = 0.55; c.lineWidth = Math.max(2, L * 0.02);
    for (let i = 0; i < 5; i++) {
      const sx = L * 0.22 - i * L * 0.13;
      c.beginPath(); c.moveTo(sx, -Hh * 0.55); c.quadraticCurveTo(sx - L * 0.05, 0, sx, Hh * 0.55); c.stroke();
    }
    c.globalAlpha = 0.8; c.fillStyle = sp.accent;
    const r = makeRng(sp.id.length * 29 + 3);
    for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((r() - 0.45) * L * 0.8, (r() - 0.5) * Hh * 0.7, 1.6 + r() * L * 0.01, 0, 7); c.fill(); }
    c.restore(); c.globalAlpha = 1;
    // gill + mouth
    c.strokeStyle = 'rgba(6,32,48,0.55)'; c.lineWidth = Math.max(2, L * 0.011);
    c.beginPath(); c.arc(L * 0.3, 0, Hh * 0.34, -1.15, 1.15); c.stroke();
    c.beginPath(); c.moveTo(L * 0.5, Hh * 0.04); c.quadraticCurveTo(L * 0.42, Hh * 0.14, L * 0.36, Hh * 0.1); c.stroke();
  }
  // eye
  const ex = sp.shape === 'ray' ? L * 0.36 : L * 0.38, ey = sp.shape === 'ray' ? -Hh * 0.1 : -Hh * 0.14;
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex, ey, Math.max(3, L * 0.026), 0, 7); c.fill();
  c.fillStyle = '#0a1c2a'; c.beginPath(); c.arc(ex + L * 0.008, ey, Math.max(1.8, L * 0.014), 0, 7); c.fill();
  c.restore();
}

function splash(c, x, y, scale, t) {
  c.strokeStyle = 'rgba(220,248,255,0.9)'; c.lineWidth = 3;
  for (const [rx, a] of [[46, 0.85], [78, 0.55], [116, 0.32]]) {
    c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, rx * scale, rx * 0.2 * scale, 0, 0, 7); c.stroke();
  }
  c.globalAlpha = 1; c.fillStyle = '#e6fbff';
  const r = makeRng(1234);
  for (let i = 0; i < 42; i++) {
    const ang = Math.PI * (0.12 + r() * 0.76), d = (30 + r() * 120) * scale;
    const px = x + Math.cos(ang) * d * (r() > 0.5 ? 1 : -1) * 0.9;
    const py = y - Math.sin(ang) * d * 0.85 + Math.sin(t * 6 + i) * 2;
    c.globalAlpha = 0.45 + r() * 0.55;
    c.beginPath(); c.arc(px, py, 1.6 + r() * 3.4, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

function header(c, state) {
  c.fillStyle = 'rgba(4,22,36,0.94)'; c.fillRect(0, 0, W, 64);
  c.fillStyle = GOLD; c.fillRect(0, 64, W, 3);
  txt(c, 'MOONREEL', 26, 33, 36, GOLD, 'left', BLACK);
  txt(c, 'one night · full moon', 262, 35, 16, MUT);
  const wShort = ['Clear', 'Sea mist', 'Wind', 'Rain', 'Cold'][state.weatherIdx];
  chip(c, 486, 12, 176, 'NIGHT', clockLabel(state.minutes), INK);
  chip(c, 670, 12, 200, 'WEATHER', wShort, TEAL);
  chip(c, 878, 12, 176, 'COINS', fmt(state.coins));
  chip(c, 1062, 12, 194, 'SPECIES', `${state.discovered.size}/18`, CORAL);
}

// ---------- scenes ----------
function fightScene(c, state) {
  const t = state.t, ft = state.fight;
  background(c, t);
  const bend = 0.25 + ft.tension / 130;
  const { tipX, tipY } = pierAndFisher(c, t, bend);
  // fish position: leaping arc or thrashing at the surface
  const leap = ft.leap > 0 ? ft.leap : 0.5;
  const fx = 856 - leap * 60, fy = 478 - Math.sin(Math.PI * leap) * 205;
  const ang = -0.62 + leap * 1.05;
  splash(c, 838, 484, 1.25, t);
  // taut line to the fish's mouth (head faces left)
  const mouthX = fx - 196, mouthY = fy + 16;
  const vib = ft.tension > 80 ? Math.sin(t * 46) * 2.4 : 0;
  c.strokeStyle = ft.tension > 82 ? '#ffb3a3' : '#f4fbff'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(tipX, tipY);
  c.quadraticCurveTo((tipX + mouthX) / 2, (tipY + mouthY) / 2 + 14 - ft.tension * 0.12 + vib, mouthX, mouthY);
  c.stroke();
  drawFish(c, fx, fy, 440, ang, ft.species, -1);
  splash(c, 700, 492, 0.7, t + 2);
  header(c, state);
  // urgency banner
  const danger = ft.tension >= 80;
  const banner = danger ? `LINE AT ${Math.round(ft.tension)}% — EASE OFF!`
    : ft.tension >= 55 ? `LINE AT ${Math.round(ft.tension)}% — STEADY…`
    : `LINE AT ${Math.round(ft.tension)}% — REEL IT IN!`;
  rr(c, 350, 80, 580, 52, 14);
  c.fillStyle = danger ? 'rgba(122,26,18,0.94)' : 'rgba(8,52,64,0.94)'; c.fill();
  c.strokeStyle = danger ? CORAL : TEAL; c.lineWidth = 3; c.stroke();
  txt(c, banner, 640, 107, 31, danger ? '#ffe3da' : TEAL, 'center', BLACK);
  // tension panel
  panel(c, 24, 508, 612, 188, danger ? CORAL : EDGE);
  txt(c, 'LINE TENSION', 48, 540, 21, MUT);
  txt(c, `${Math.round(ft.tension)}%`, 612, 534, 38, danger ? CORAL : GOLD, 'right', BLACK);
  const bx = 48, bw = 564, by = 566;
  const zones = [[0, 35, '#1d7a6e'], [35, 70, '#35d07f'], [70, 85, '#f5b942'], [85, 100, '#e63b2e']];
  for (const [a, b, col] of zones) { c.fillStyle = col; c.fillRect(bx + bw * a / 100, by, bw * (b - a) / 100, 30); }
  rr(c, bx, by, bw, 30, 8); c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2; c.stroke();
  const mxp = bx + bw * ft.tension / 100;
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(mxp - 9, by - 12); c.lineTo(mxp + 9, by - 12); c.lineTo(mxp, by + 2); c.closePath(); c.fill();
  c.fillRect(mxp - 2, by - 4, 4, 38);
  txt(c, 'SAFE ZONE 35–70%', bx + bw * 0.525, by + 15, 15, '#06281c', 'center', FONT, '900');
  txt(c, 'SNAP!', bx + bw * 0.925, by + 15, 15, '#ffffff', 'center', FONT, '900');
  txt(c, 'FISH STAMINA', 48, 626, 17, MUT);
  txt(c, `${Math.round(ft.stamina)}%`, 612, 626, 20, '#c79bff', 'right');
  rr(c, 48, 640, 564, 16, 8); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  rr(c, 48, 640, 564 * ft.stamina / 100, 16, 8); c.fillStyle = '#9b7fe8'; c.fill();
  txt(c, 'HOLD SPACE / MOUSE to reel   ·   RELEASE to give line', 48, 678, 18, INK);
  // fish card
  panel(c, 656, 508, 600, 188, GOLD);
  const rar = RARITY[ft.species.rarity];
  rr(c, 680, 526, 150, 30, 15); c.fillStyle = rar.color; c.fill();
  txt(c, rar.label, 755, 542, 16, '#23180a', 'center', FONT, '900');
  txt(c, `≈ ${ft.kg.toFixed(1)} kg`, 1232, 542, 26, GOLD, 'right', BLACK);
  txt(c, ft.species.name, 680, 584, 38, INK, 'left', BLACK);
  const pat = { run: 'RUNNING — steady pull', dive: 'DIVING — tension spikes', leap: 'LEAPING — ease off now!', rest: 'TIRED — reel hard!' }[ft.pattern];
  txt(c, `PATTERN: ${pat}`, 680, 622, 20, CORAL);
  const spot = spotById(state.spotId), bait = baitById(state.baitId), dep = depthById(state.depthId);
  txt(c, `${spot.name} · ${dep.name} ${dep.range} · ${bait.name} · ${Math.round(ft.distance)} m of line out`, 680, 654, 18, MUT);
  txt(c, `${WEATHERS[state.weatherIdx].name} · ${spot.current.toLowerCase()} · water ${spot.temp}`, 680, 680, 17, TEAL);
}

function sonarCounts(spotId) {
  const r = makeRng(spotId.split('').reduce((s, ch) => s + ch.charCodeAt(0) * 7, 3));
  return DEPTHS.map(() => 2 + Math.floor(r() * 6));
}

function castScene(c, state) {
  background(c, state.t, 0.42);
  header(c, state);
  // spot map / cards
  panel(c, 24, 80, 748, 420);
  txt(c, 'CHOOSE YOUR SPOT', 48, 112, 26, GOLD, 'left', BLACK);
  txt(c, 'keys 1–6', 748, 112, 18, MUT, 'right');
  SPOTS.forEach((spot, i) => {
    const x = 44 + (i % 3) * 240, y = 136 + Math.floor(i / 3) * 176, w = 228, h = 162;
    const sel = spot.id === state.spotId;
    rr(c, x, y, w, h, 14);
    c.fillStyle = sel ? 'rgba(255,209,102,0.16)' : 'rgba(12,52,76,0.85)'; c.fill();
    c.strokeStyle = sel ? GOLD : EDGE; c.lineWidth = sel ? 3.5 : 1.6; c.stroke();
    c.fillStyle = sel ? GOLD : '#155e7a'; c.beginPath(); c.arc(x + 26, y + 28, 16, 0, 7); c.fill();
    txt(c, spot.key, x + 26, y + 29, 19, sel ? '#23180a' : INK, 'center', BLACK);
    txt(c, spot.name, x + 52, y + 29, spot.name.length > 13 ? 17.5 : 20, INK, 'left', FONT, '900');
    txt(c, `${spot.depthM} m deep · ${spot.temp}`, x + 16, y + 66, 17, TEAL);
    txt(c, `Current: ${spot.current}`, x + 16, y + 92, 16, MUT);
    txt(c, 'TARGET', x + 16, y + 118, 13, MUT);
    txt(c, spot.target, x + 80, y + 118, 15, GOLD);
    if (sel) { rr(c, x + w - 104, y + h - 34, 90, 24, 12); c.fillStyle = GOLD; c.fill(); txt(c, 'SELECTED', x + w - 59, y + h - 21, 13, '#23180a', 'center', FONT, '900'); }
    else txt(c, spot.blurb, x + 16, y + h - 20, 13.5, MUT);
  });
  // sonar
  const spot = spotById(state.spotId);
  panel(c, 788, 80, 468, 420);
  txt(c, 'SONAR', 812, 112, 26, TEAL, 'left', BLACK);
  txt(c, `${spot.name} · ${spot.depthM} m`, 1232, 112, 18, MUT, 'right');
  const counts = sonarCounts(spot.id);
  DEPTHS.forEach((dep, i) => {
    const y = 136 + i * 104, sel = dep.id === state.depthId;
    rr(c, 812, y, 420, 92, 12);
    const g = c.createLinearGradient(0, y, 0, y + 92);
    g.addColorStop(0, ['rgba(24,110,120,0.85)', 'rgba(16,74,116,0.9)', 'rgba(38,42,110,0.92)'][i]);
    g.addColorStop(1, ['rgba(14,80,96,0.85)', 'rgba(10,52,92,0.9)', 'rgba(24,26,80,0.92)'][i]);
    c.fillStyle = g; c.fill();
    c.strokeStyle = sel ? GOLD : 'rgba(127,231,220,0.35)'; c.lineWidth = sel ? 3.5 : 1.5; c.stroke();
    txt(c, dep.name, 830, y + 26, 20, sel ? GOLD : INK, 'left', FONT, '900');
    txt(c, dep.range, 830, y + 54, 16, MUT);
    txt(c, `${counts[i]} fish`, 1214, y + 26, 19, TEAL, 'right');
    if (sel) txt(c, 'CASTING HERE', 1214, y + 56, 15, GOLD, 'right', FONT, '900');
    // fish silhouettes in the layer
    const layerSpecies = SPECIES.filter(s => s.depth === dep.id && s.spots.includes(spot.id));
    const fallback = SPECIES.filter(s => s.depth === dep.id);
    const r = makeRng(spot.id.length * 31 + i * 17);
    for (let k = 0; k < Math.min(counts[i], 5); k++) {
      const sp = (layerSpecies.length ? layerSpecies : fallback)[k % (layerSpecies.length || fallback.length)];
      const fx = 978 + r() * 92, fy = y + 30 + r() * 44;
      c.globalAlpha = 0.92;
      drawFish(c, fx, fy, 40 + r() * 24, (r() - 0.5) * 0.24, sp, r() > 0.5 ? 1 : -1);
      c.globalAlpha = 1;
    }
  });
  const bait = baitById(state.baitId);
  txt(c, `${bait.name} + ${depthById(state.depthId).name} layer: ${spot.target} lives here`, 812, 472, 16, GOLD);
  // bait shop strip
  panel(c, 24, 516, 1232, 180);
  txt(c, 'BAIT SHOP', 48, 544, 24, GOLD, 'left', BLACK);
  txt(c, `A / D choose bait · ↑ ↓ depth · SPACE cast · B back to the pier`, 1232, 544, 17, MUT, 'right');
  BAITS.forEach((b, i) => {
    const x = 44 + i * 133, y = 566, w = 124, h = 112;
    const sel = b.id === state.baitId;
    const stock = state.baitStock[b.id] ?? b.stock;
    rr(c, x, y, w, h, 12);
    c.fillStyle = sel ? 'rgba(255,122,102,0.18)' : 'rgba(12,52,76,0.85)'; c.fill();
    c.strokeStyle = sel ? CORAL : EDGE; c.lineWidth = sel ? 3.5 : 1.5; c.stroke();
    const words = b.name.split(' ');
    txt(c, words.slice(0, -1).join(' ') || words[0], x + w / 2, y + 24, 17, INK, 'center', FONT, '900');
    if (words.length > 1) txt(c, words[words.length - 1], x + w / 2, y + 46, 17, INK, 'center', FONT, '900');
    txt(c, b.price === 0 ? 'FREE' : `${b.price} coins`, x + w / 2, y + 72, 17, GOLD, 'center');
    txt(c, `×${stock} · ${depthById(b.lure).name}`, x + w / 2, y + 94, 14, stock > 0 ? TEAL : CORAL, 'center');
  });
}

function catchScene(c, state) {
  background(c, state.t, 0.45);
  header(c, state);
  const entry = state.lastCatch;
  const sp = speciesById(entry.speciesId);
  const rar = RARITY[sp.rarity];
  // catch card
  panel(c, 24, 84, 556, 612, GOLD);
  if (entry.record) {
    rr(c, 150, 104, 304, 44, 22); c.fillStyle = GOLD; c.fill();
    txt(c, '★ NEW RECORD ★', 302, 127, 24, '#23180a', 'center', BLACK);
  }
  // halo + fish
  const halo = c.createRadialGradient(302, 300, 30, 302, 300, 230);
  halo.addColorStop(0, 'rgba(255,209,102,0.4)'); halo.addColorStop(1, 'rgba(255,209,102,0)');
  c.fillStyle = halo; c.fillRect(60, 150, 484, 320);
  drawFish(c, sp.shape === 'ray' ? 326 : 302, 302, sp.shape === 'ray' ? 376 : 400, -0.06, sp, 1);
  rr(c, 222, 438, 160, 32, 16); c.fillStyle = rar.color; c.fill();
  txt(c, rar.label, 302, 455, 17, '#23180a', 'center', FONT, '900');
  txt(c, sp.name, 302, 506, 44, INK, 'center', BLACK);
  // stat tiles
  const tiles = [['WEIGHT', `${entry.kg.toFixed(1)} kg`], ['VALUE', `${fmt(entry.coins)} coins`], ['CAUGHT', entry.clock]];
  tiles.forEach(([label, value], i) => {
    const x = 48 + i * 176;
    rr(c, x, 540, 164, 74, 12); c.fillStyle = 'rgba(12,52,76,0.9)'; c.fill();
    c.strokeStyle = EDGE; c.lineWidth = 1.5; c.stroke();
    txt(c, label, x + 82, 562, 14, MUT, 'center');
    txt(c, value, x + 82, 592, 26, GOLD, 'center', BLACK);
  });
  // cause and effect
  const bait = baitById(entry.baitId), spot = spotById(entry.spotId), dep = depthById(entry.depthId);
  txt(c, 'WHY IT BIT', 48, 640, 15, TEAL);
  txt(c, `${bait.name} + ${dep.name} layer + ${spot.name}`, 48, 664, 19, INK);
  txt(c, `spot ×3.2 · depth ×3.0 · bait ×${(1.7 * (entry.baitId === 'glow' && dep.id === 'deep' ? 2.2 : 1)).toFixed(1)} odds for ${sp.name}`, 48, 686, 15, MUT);
  // night log
  panel(c, 604, 84, 652, 612);
  const tot = totals(state);
  txt(c, "TONIGHT'S LOG", 632, 118, 28, GOLD, 'left', BLACK);
  txt(c, `${tot.count} catches · ${tot.species}/18 species`, 1228, 118, 18, MUT, 'right');
  const rows = state.log.slice(-8);
  rows.forEach((e, i) => {
    const y = 150 + i * 56, s2 = speciesById(e.speciesId), last = i === rows.length - 1;
    rr(c, 628, y, 604, 48, 10);
    c.fillStyle = last ? 'rgba(255,209,102,0.18)' : 'rgba(12,52,76,0.72)'; c.fill();
    if (last) { c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = RARITY[s2.rarity].color; c.beginPath(); c.arc(652, y + 24, 7, 0, 7); c.fill();
    txt(c, s2.name, 672, y + 24, 19, INK, 'left', FONT, '900');
    const shortSpot = { pier: 'Pier', mouth: 'River Mouth', reef: 'Reef', wreck: 'Wreck', mangrove: 'Mangrove', abyss: 'Abyss' }[e.spotId];
    txt(c, shortSpot, 968, y + 24, 16, MUT, 'right');
    txt(c, `${e.kg.toFixed(1)} kg`, 1072, y + 24, 19, TEAL, 'right');
    txt(c, `${fmt(e.coins)} coins`, 1216, y + 24, 19, GOLD, 'right');
  });
  const ty = 150 + rows.length * 56 + 8;
  rr(c, 628, ty, 604, 62, 12); c.fillStyle = 'rgba(255,122,102,0.16)'; c.fill();
  c.strokeStyle = CORAL; c.lineWidth = 2; c.stroke();
  txt(c, 'NIGHT TOTAL SO FAR', 652, ty + 31, 17, MUT);
  txt(c, `${tot.kg.toFixed(1)} kg · ${fmt(tot.coins)} coins`, 1216, ty + 31, 28, GOLD, 'right', BLACK);
  txt(c, 'SPACE cast again · B spots & bait · R restart night', 930, 676, 17, MUT, 'center');
}

function reportScene(c, state) {
  background(c, state.t, 0.55);
  const tot = totals(state);
  txt(c, 'MOONREEL', 40, 58, 52, GOLD, 'left', BLACK);
  txt(c, 'NIGHT REPORT · 8:00 PM – 4:00 AM · full moon harbor', 42, 102, 20, MUT);
  // grade badge
  c.beginPath(); c.arc(1152, 64, 50, 0, 7); c.fillStyle = GOLD; c.fill();
  c.lineWidth = 4; c.strokeStyle = '#fff3d6'; c.stroke();
  txt(c, nightGrade(state), 1152, 66, 54, '#23180a', 'center', BLACK);
  txt(c, 'NIGHT GRADE', 1152, 126, 14, MUT, 'center');
  // big numbers
  const cards = [
    [`${tot.count}`, 'FISH CAUGHT', TEAL],
    [`${tot.kg.toFixed(1)} kg`, 'TOTAL WEIGHT', INK],
    [`${fmt(tot.coins)} coins`, 'COINS EARNED', GOLD],
    [`${tot.species}/18`, 'SPECIES FOUND', CORAL],
  ];
  cards.forEach(([value, label, color], i) => {
    const x = 40 + i * 305;
    panel(c, x, 140, 288, 118, i === 2 ? GOLD : EDGE);
    txt(c, value, x + 144, 188, value.length > 9 ? 37 : 46, color, 'center', BLACK);
    txt(c, label, x + 144, 232, 16, MUT, 'center');
  });
  // species table, two columns
  panel(c, 40, 278, 760, 352);
  txt(c, 'SPECIES LANDED TONIGHT', 68, 310, 23, GOLD, 'left', BLACK);
  const bySpecies = new Map();
  for (const e of state.log) {
    const cur = bySpecies.get(e.speciesId) || { count: 0, best: 0, kg: 0 };
    cur.count++; cur.kg += e.kg; cur.best = Math.max(cur.best, e.kg);
    bySpecies.set(e.speciesId, cur);
  }
  const list = [...bySpecies.entries()].sort((a, b) => b[1].best - a[1].best);
  list.forEach(([id, agg], i) => {
    const col = Math.floor(i / 8), row = i % 8;
    const x = 68 + col * 368, y = 348 + row * 35;
    const sp = speciesById(id);
    c.fillStyle = RARITY[sp.rarity].color; c.beginPath(); c.arc(x + 7, y, 6, 0, 7); c.fill();
    txt(c, sp.name, x + 24, y, 18, INK);
    txt(c, `×${agg.count}`, x + 236, y, 17, MUT, 'right');
    txt(c, `best ${agg.best.toFixed(1)} kg`, x + 348, y, 17, TEAL, 'right');
  });
  if (list.length < 16) txt(c, `${16 - list.length} more species still hiding in the dark…`, 68, 604, 16, MUT);
  // biggest fish
  panel(c, 820, 278, 420, 352, GOLD);
  txt(c, 'BIGGEST FISH', 848, 310, 23, GOLD, 'left', BLACK);
  if (tot.biggest) {
    const sp = speciesById(tot.biggest.speciesId);
    const halo = c.createRadialGradient(1030, 420, 20, 1030, 420, 190);
    halo.addColorStop(0, 'rgba(255,209,102,0.38)'); halo.addColorStop(1, 'rgba(255,209,102,0)');
    c.fillStyle = halo; c.fillRect(840, 320, 380, 210);
    drawFish(c, 1030, 424, 330, -0.05, sp, 1);
    txt(c, sp.name, 1030, 516, 30, INK, 'center', BLACK);
    txt(c, `${tot.biggest.kg.toFixed(1)} kg · ${fmt(tot.biggest.coins)} coins · ${spotById(tot.biggest.spotId).name}`, 1030, 552, 19, GOLD, 'center');
    const rarest = state.log.reduce((best, e) =>
      RARITY[speciesById(e.speciesId).rarity].weight < RARITY[speciesById(best.speciesId).rarity].weight ? e : best, state.log[0]);
    txt(c, `Rarest: ${speciesById(rarest.speciesId).name} (${RARITY[speciesById(rarest.speciesId).rarity].label})`, 1030, 586, 17, MUT, 'center');
  }
  // footer content strip
  rr(c, 40, 648, 1200, 48, 12); c.fillStyle = 'rgba(4,22,36,0.92)'; c.fill();
  c.strokeStyle = EDGE; c.lineWidth = 1.5; c.stroke();
  txt(c, `${SPECIES.length} species  ·  ${SPOTS.length} spots  ·  ${BAITS.length} baits  ·  ${DEPTHS.length} depth layers  ·  ${WEATHERS.length} weathers  ·  1 legendary moon`, 640, 673, 20, TEAL, 'center');
}

function aimScene(c, state) {
  const t = state.t;
  background(c, t);
  const { tipX, tipY } = pierAndFisher(c, t, 0.22);
  // bobber + line
  const bx = 760 + Math.sin(t * 0.9) * 14, by = 492 + Math.sin(t * 2.1) * 4;
  c.strokeStyle = 'rgba(244,251,255,0.85)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(tipX, tipY);
  c.quadraticCurveTo(560, 430, bx, by); c.stroke();
  c.strokeStyle = 'rgba(127,231,220,0.6)';
  for (const r of [16, 30, 46]) { c.beginPath(); c.ellipse(bx, by + 4, r + Math.sin(t * 3) * 3, r * 0.24, 0, 0, 7); c.stroke(); }
  c.fillStyle = CORAL; c.beginPath(); c.arc(bx, by, 9, Math.PI, 0); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx, by, 9, 0, Math.PI); c.fill();
  // curious fish shadow under the bobber
  const spot = spotById(state.spotId);
  const target = SPECIES.find(s => s.name === spot.target) || SPECIES[0];
  c.globalAlpha = 0.5;
  drawFish(c, bx - 90 + Math.sin(t * 0.7) * 36, 580, 170, 0.04, target, 1);
  c.globalAlpha = 0.32;
  drawFish(c, 1020, 640, 220, -0.03, SPECIES[9], -1);
  c.globalAlpha = 1;
  if (state.phase === 'waiting') {
    rr(c, 430, 84, 420, 50, 14); c.fillStyle = 'rgba(8,52,64,0.92)'; c.fill();
    c.strokeStyle = TEAL; c.lineWidth = 2.5; c.stroke();
    txt(c, '…something is circling the bait…', 640, 110, 22, TEAL, 'center');
  }
  header(c, state);
  // setup panel
  panel(c, 24, 522, 700, 174);
  txt(c, `${spot.name}`, 48, 556, 30, GOLD, 'left', BLACK);
  txt(c, `${spot.depthM} m · ${spot.temp} · ${spot.current}`, 700, 556, 18, TEAL, 'right');
  const dep = depthById(state.depthId), bait = baitById(state.baitId);
  txt(c, `Depth: ${dep.name} ${dep.range}   (↑ ↓)`, 48, 596, 20, INK);
  txt(c, `Bait: ${bait.name} ×${state.baitStock[bait.id]}   (A / D)`, 48, 628, 20, INK);
  txt(c, state.message, 48, 664, 18, CORAL);
  // night progress + log summary
  panel(c, 744, 522, 512, 174);
  const tot = totals(state);
  txt(c, 'TONIGHT', 768, 556, 20, MUT);
  txt(c, `${tot.count} fish · ${tot.kg.toFixed(1)} kg · ${fmt(tot.coins)} coins`, 1232, 556, 22, GOLD, 'right', BLACK);
  txt(c, 'Night progress 8 PM → 4 AM', 768, 596, 16, MUT);
  rr(c, 768, 614, 464, 16, 8); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  const prog = Math.min(1, Math.max(0, (state.minutes - 1200) / 480));
  rr(c, 768, 614, 464 * prog, 16, 8); c.fillStyle = GOLD; c.fill();
  txt(c, 'SPACE cast · 1–6 spot · B bait shop & sonar · R restart', 768, 662, 17, INK);
}

export function draw(c, state) {
  c.clearRect(0, 0, W, H);
  switch (state.phase) {
    case 'fight': fightScene(c, state); break;
    case 'shop': castScene(c, state); break;
    case 'caught': catchScene(c, state); break;
    case 'report': reportScene(c, state); break;
    default: aimScene(c, state);
  }
}
