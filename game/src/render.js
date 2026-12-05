// Canvas rendering for Glass Harbor. Four views share one header and
// one status bar; each view is drawn from state alone, so a screenshot
// is always a real frame of the game. Layout is fixed to a 1280x720
// chart and every label sits on that grid — nothing is left to chance.

import { CONTRACTS, SURFACE_FINDS } from './world.js';
import { targetPlanet, routeVerdict } from './state.js';

export const TABS = [
  { id: 'explore', label: '1  EXPLORE', x: 784, y: 10, w: 114, h: 36 },
  { id: 'atlas',   label: '2  ATLAS',   x: 906, y: 10, w: 114, h: 36 },
  { id: 'surface', label: '3  SURFACE', x: 1028, y: 10, w: 114, h: 36 },
  { id: 'harbor',  label: '4  HARBOR',  x: 1150, y: 10, w: 114, h: 36 },
];

export const REFIT_CARDS = Array.from({ length: 6 }, (_, i) => ({
  x: 16 + i * (196 + 14.4), y: 428, w: 196, h: 204,
}));

export const ROUTE_OPTIONS = [
  { id: 'direct', x: 914, y: 380, w: 332, h: 84 },
  { id: 'reef',   x: 914, y: 474, w: 332, h: 84 },
];

const INK = '#eaf4ff';
const MUTED = '#9db4cc';
const FAINT = '#6d86a3';
const CYAN = '#6ee7d8';
const AMBER = '#ffcf7a';
const CORAL = '#ff9d7a';
const PANEL = 'rgba(13,27,46,0.92)';
const EDGE = '#24405e';

// Deterministic starfield: same sky every load, so screenshots compare.
const STARS = Array.from({ length: 260 }, (_, i) => {
  const a = Math.sin(i * 127.1) * 43758.5453;
  const b = Math.sin(i * 311.7) * 12543.1234;
  return { x: (a - Math.floor(a)) * 1280, y: (b - Math.floor(b)) * 720, r: 0.6 + ((i * 7) % 10) / 7, tw: i % 5 };
});

function panel(ctx, x, y, w, h, fill = PANEL) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size = 14, color = INK, weight = 400, align = 'left') {
  ctx.font = `${weight} ${size}px "Segoe UI", Arial, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function heading(ctx, str, x, y) {
  text(ctx, str, x, y, 12, CYAN, 700);
  ctx.fillStyle = 'rgba(110,231,216,0.35)';
  ctx.fillRect(x, y + 6, 34, 2);
}

function wrap(ctx, str, maxWidth, size) {
  ctx.font = `400 ${size}px "Segoe UI", Arial, sans-serif`;
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function bar(ctx, x, y, w, label, value, max, color) {
  text(ctx, label, x, y, 12.5, MUTED, 600);
  text(ctx, `${Math.round(value)} / ${max}`, x + w, y, 12.5, INK, 700, 'right');
  ctx.fillStyle = '#16283f';
  ctx.beginPath(); ctx.roundRect(x, y + 6, w, 9, 4); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y + 6, Math.max(9, (w * value) / max), 9, 4); ctx.fill();
}

function sky(ctx, x, y, w, h, tick) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#0a1830');
  g.addColorStop(0.55, '#07111f');
  g.addColorStop(1, '#0d1026');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const nebulae = [
    [x + w * 0.24, y + h * 0.3, w * 0.34, 'rgba(64,110,190,0.20)'],
    [x + w * 0.78, y + h * 0.22, w * 0.3, 'rgba(140,80,190,0.16)'],
    [x + w * 0.6, y + h * 0.82, w * 0.36, 'rgba(30,160,150,0.13)'],
  ];
  for (const [nx, ny, nr, col] of nebulae) {
    const rg = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
    rg.addColorStop(0, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }
  for (const s of STARS) {
    if (s.x < x || s.x > x + w || s.y < y || s.y > y + h) continue;
    const a = 0.45 + 0.4 * Math.abs(Math.sin(tick * 0.7 + s.tw));
    ctx.fillStyle = `rgba(220,238,255,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
}

function planetBody(ctx, p, scale = 1, beacon = true) {
  const r = p.r * scale;
  if (p.ring) {
    ctx.strokeStyle = 'rgba(210,225,245,0.55)';
    ctx.lineWidth = Math.max(2, 4 * scale);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.65, r * 0.42, -0.28, Math.PI, Math.PI * 2); ctx.stroke();
  }
  const g = ctx.createRadialGradient(p.x - r * 0.4, p.y - r * 0.45, r * 0.1, p.x, p.y, r * 1.15);
  g.addColorStop(0, p.hue[0]);
  g.addColorStop(0.55, p.hue[1]);
  g.addColorStop(1, p.hue[2]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.ellipse(p.x - r * 0.2, p.y - r * 0.25, r * 0.85, r * 0.2, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(p.x + r * 0.25, p.y + r * 0.45, r * 0.9, r * 0.24, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (p.ring) {
    ctx.strokeStyle = 'rgba(225,238,252,0.8)';
    ctx.lineWidth = Math.max(2, 4 * scale);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.65, r * 0.42, -0.28, 0, Math.PI); ctx.stroke();
  }
  // Lighthouse beacon: amber rays when lit, a hollow diamond when dark.
  if (!beacon) return;
  const by = p.y - r - 13 * scale;
  if (p.lit) {
    ctx.strokeStyle = 'rgba(255,207,122,0.75)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * 7, by + Math.sin(a) * 7);
      ctx.lineTo(p.x + Math.cos(a) * 13, by + Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.fillStyle = AMBER;
  } else {
    ctx.fillStyle = '#42566e';
  }
  ctx.beginPath();
  ctx.moveTo(p.x, by - 6); ctx.lineTo(p.x + 5, by); ctx.lineTo(p.x, by + 6); ctx.lineTo(p.x - 5, by);
  ctx.closePath(); ctx.fill();
}

function shipShape(ctx, x, y, angle, scale, thrust, tick) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const flame = thrust ? 26 + Math.sin(tick * 22) * 5 : 11 + Math.sin(tick * 9) * 2;
  const fg = ctx.createLinearGradient(-16, 0, -16 - flame, 0);
  fg.addColorStop(0, 'rgba(160,240,255,0.95)');
  fg.addColorStop(0.5, 'rgba(80,180,255,0.55)');
  fg.addColorStop(1, 'rgba(80,180,255,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-15, -5); ctx.lineTo(-16 - flame, 0); ctx.lineTo(-15, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8d8ea';
  ctx.beginPath();
  ctx.moveTo(-14, -13); ctx.lineTo(-4, -4); ctx.lineTo(-14, -3);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, 13); ctx.lineTo(-4, 4); ctx.lineTo(-14, 3);
  ctx.closePath(); ctx.fill();
  const hull = ctx.createLinearGradient(0, -9, 0, 9);
  hull.addColorStop(0, '#f2f7fc');
  hull.addColorStop(0.55, '#aebfd4');
  hull.addColorStop(1, '#687d99');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(24, 0); ctx.lineTo(6, -8); ctx.lineTo(-16, -6); ctx.lineTo(-19, 0);
  ctx.lineTo(-16, 6); ctx.lineTo(6, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = CYAN;
  ctx.beginPath(); ctx.ellipse(9, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.fillRect(-13, -2, 9, 4);
  ctx.restore();
}

function header(ctx, s) {
  ctx.fillStyle = '#0a1626';
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = EDGE;
  ctx.fillRect(0, 57, 1280, 1);
  text(ctx, 'GLASS HARBOR', 16, 27, 21, INK, 800);
  text(ctx, 'wake 9 Lighthouses in 60 days', 16, 47, 12, MUTED, 500);
  const chips = [
    [`DAY ${Math.floor(s.day)} / ${s.dayLimit}`, AMBER],
    [`LIGHTS ${s.lights} / ${s.lightsTotal}`, AMBER],
    [`FUEL ${Math.round(s.fuel)}`, CYAN],
    [`DATA ${s.data}`, CYAN],
  ];
  chips.forEach(([label, color], i) => {
    const x = 272 + i * 124;
    panel(ctx, x, 10, 116, 36, '#0e1e33');
    text(ctx, label, x + 58, 33, 14, color, 800, 'center');
  });
  for (const tab of TABS) {
    const active = s.view === tab.id;
    panel(ctx, tab.x, tab.y, tab.w, tab.h, active ? '#17405a' : '#0e1e33');
    if (active) { ctx.strokeStyle = CYAN; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 10); ctx.stroke(); }
    text(ctx, tab.label, tab.x + tab.w / 2, tab.y + 23, 13, active ? INK : MUTED, 800, 'center');
  }
}

const CONTROLS = {
  explore: 'WASD / arrows thrust · mouse aims · SPACE scan · E land or wake · click a planet to plot its route',
  atlas: 'Click a route to choose it · 1 explore · 3 surface · 4 harbor · contracts pay on delivery',
  surface: 'A / D or arrows drive the rover · E wake the beacon (Alloy 10) · 1 return to orbit view',
  harbor: 'Click a refit card to fit it · Silent Dock repairs hull · 1 undock and explore',
};

function statusBar(ctx, s) {
  panel(ctx, 16, 648, 1248, 56);
  ctx.fillStyle = AMBER;
  ctx.fillRect(16, 648, 4, 56);
  text(ctx, s.message, 36, 673, 15, INK, 700);
  text(ctx, CONTROLS[s.view], 36, 694, 12.5, MUTED, 500);
  text(ctx, s.paused ? 'PAUSED — P to resume' : 'P pause · R restart', 1244, 694, 12.5, FAINT, 600, 'right');
}

function logPanel(ctx, s, x, y, w) {
  heading(ctx, 'DISCOVERY LOG', x, y);
  const entries = s.log.slice(-6);
  entries.forEach((e, i) => {
    const ly = y + 24 + i * 21;
    text(ctx, `D${e.day}`, x, ly, 12, AMBER, 800);
    text(ctx, e.text, x + 36, ly, 12, '#cfe0f2', 500);
  });
}

function drawExplore(ctx, s, mouse) {
  panel(ctx, 16, 72, 864, 560, '#07111f');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.clip();
  sky(ctx, 16, 72, 864, 560, s.tick);
  const target = targetPlanet(s);
  const verdict = routeVerdict(s, target);
  // Plotted route: dashed line, waypoint ticks, verdict pill midway.
  ctx.strokeStyle = 'rgba(110,231,216,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.moveTo(s.ship.x, s.ship.y); ctx.lineTo(target.x, target.y); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 1; i <= 3; i++) {
    const wx = s.ship.x + ((target.x - s.ship.x) * i) / 4;
    const wy = s.ship.y + ((target.y - s.ship.y) * i) / 4;
    ctx.fillStyle = CYAN;
    ctx.beginPath(); ctx.arc(wx, wy, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Scan ring answering outward from the ship.
  if (s.scan.active) {
    ctx.strokeStyle = 'rgba(110,231,216,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(s.ship.x, s.ship.y, s.scan.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,231,216,0.3)';
    ctx.beginPath(); ctx.arc(s.ship.x, s.ship.y, s.scan.r * 0.72, 0, Math.PI * 2); ctx.stroke();
  }
  for (const site of s.sites) {
    ctx.fillStyle = site.taken ? '#3d5269' : AMBER;
    ctx.save();
    ctx.translate(site.x, site.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
    const align = site.x > 790 ? 'right' : 'center';
    const lx = site.x > 790 ? site.x + 10 : site.x;
    text(ctx, site.name, lx, site.y - 14, 11.5, site.taken ? FAINT : '#ffe2ae', 700, align);
    text(ctx, site.taken ? 'claimed' : site.reward, lx, site.y + 22, 10.5, MUTED, 500, align);
  }
  for (const p of s.planets) {
    if (p.id === target.id) {
      ctx.strokeStyle = 'rgba(255,207,122,0.85)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 14, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    planetBody(ctx, p);
    text(ctx, p.name, p.x, p.y + p.r + 20, 14.5, INK, 800, 'center');
    text(ctx, `${p.kind} · ${p.lit ? 'LIGHT LIT' : 'DARK'}`, p.x, p.y + p.r + 37, 10.5, p.lit ? AMBER : MUTED, 600, 'center');
  }
  // Ion trail behind the drifting ship, then the ship itself.
  for (let i = 1; i <= 7; i++) {
    ctx.fillStyle = `rgba(110,200,255,${(0.34 - i * 0.04).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(s.ship.x - s.ship.vx * i * 0.55, s.ship.y - s.ship.vy * i * 0.55, 4.5 - i * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  const aim = mouse && mouse.inside ? Math.atan2(mouse.y - s.ship.y, mouse.x - s.ship.x) : s.ship.angle;
  shipShape(ctx, s.ship.x, s.ship.y, aim, 1.15, s.ship.thrust, s.tick);
  text(ctx, 'YOU · KESTREL', s.ship.x, s.ship.y + 42, 11.5, CYAN, 800, 'center');
  const speed = Math.round(Math.hypot(s.ship.vx, s.ship.vy));
  text(ctx, `drifting ${speed} u/s — thrust to steer`, s.ship.x, s.ship.y + 58, 10.5, MUTED, 500, 'center');
  const midX = (s.ship.x + target.x) / 2 + 44;
  const midY = (s.ship.y + target.y) / 2 + 62;
  panel(ctx, midX - 132, midY - 17, 264, 34, 'rgba(10,28,44,0.94)');
  text(ctx, `ROUTE → ${target.name.toUpperCase()} · ${verdict.fuelNeed} FUEL · ${verdict.verdict}`,
    midX, midY + 5, 12.5, verdict.verdict === 'SAFE' ? CYAN : CORAL, 800, 'center');
  text(ctx, 'SECTOR CHART — THE GLASS REACH', 36, 98, 12, MUTED, 700);
  ctx.restore();
  ctx.strokeStyle = EDGE; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.stroke();

  panel(ctx, 896, 72, 368, 560);
  const px = 914;
  const pw = 332;
  heading(ctx, 'OBJECTIVE', px, 98);
  text(ctx, 'Wake 9 Lighthouses in 60 days.', px, 124, 16.5, INK, 800);
  text(ctx, `${s.lights} lit · ${s.lightsTotal - s.lights} dark · ${target.name} next`, px, 145, 13, MUTED, 500);
  heading(ctx, 'RESOURCES', px, 178);
  bar(ctx, px, 200, pw, 'Fuel', s.fuel, s.fuelMax, CYAN);
  bar(ctx, px, 232, pw, 'Oxygen', s.oxygen, 100, '#8fd0ff');
  bar(ctx, px, 264, pw, 'Hull', s.hull, 100, CORAL);
  const stats = [['DATA', s.data], ['ALLOY', s.alloy], ['DAY', `${Math.floor(s.day)}/${s.dayLimit}`], ['LIGHTS', `${s.lights}/${s.lightsTotal}`]];
  stats.forEach(([label, value], i) => {
    const x = px + i * 84;
    panel(ctx, x, 292, 80, 54, '#0e1e33');
    text(ctx, label, x + 40, 312, 10.5, MUTED, 700, 'center');
    text(ctx, String(value), x + 40, 336, 19, INK, 800, 'center');
  });
  panel(ctx, px, 360, pw, 88, '#0e2238');
  heading(ctx, `ROUTE TO ${target.name.toUpperCase()}`, px + 14, 384);
  text(ctx, `${verdict.dist} chart units · ${verdict.days} days · burns ${verdict.fuelNeed} fuel`, px + 14, 408, 13, '#cfe0f2', 500);
  text(ctx, `Arrival reserve ${verdict.reserve} fuel — ${verdict.verdict}`, px + 14, 430, 13.5,
    verdict.verdict === 'SAFE' ? CYAN : CORAL, 800);
  logPanel(ctx, s, px, 472, pw);
  text(ctx, 'E beside a dark world wakes it (Alloy 10).', px, 620, 12, FAINT, 500);
}

function drawAtlas(ctx, s) {
  panel(ctx, 16, 72, 864, 560, '#07111f');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.clip();
  sky(ctx, 16, 72, 864, 560, s.tick);
  ctx.strokeStyle = 'rgba(70,110,155,0.28)';
  ctx.lineWidth = 1;
  for (let gx = 16; gx <= 880; gx += 108) { ctx.beginPath(); ctx.moveTo(gx, 72); ctx.lineTo(gx, 632); ctx.stroke(); }
  for (let gy = 72; gy <= 632; gy += 93) { ctx.beginPath(); ctx.moveTo(16, gy); ctx.lineTo(880, gy); ctx.stroke(); }
  'ABCDEFGH'.split('').forEach((c, i) => text(ctx, c, 70 + i * 108, 624, 11, FAINT, 700, 'center'));
  for (let i = 0; i < 6; i++) text(ctx, String(i + 1), 30, 128 + i * 93, 11, FAINT, 700, 'center');
  const litChain = s.planets.filter((p) => p.lit);
  ctx.strokeStyle = 'rgba(255,207,122,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  litChain.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  const target = targetPlanet(s);
  const reef = s.sites.find((x) => x.id === 'glass-reef');
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = s.routeChoice === 'direct' ? CYAN : 'rgba(150,175,200,0.55)';
  ctx.lineWidth = s.routeChoice === 'direct' ? 2.6 : 1.6;
  ctx.beginPath(); ctx.moveTo(s.ship.x, s.ship.y); ctx.lineTo(target.x, target.y); ctx.stroke();
  ctx.strokeStyle = s.routeChoice === 'reef' ? CYAN : 'rgba(150,175,200,0.55)';
  ctx.lineWidth = s.routeChoice === 'reef' ? 2.6 : 1.6;
  ctx.beginPath(); ctx.moveTo(s.ship.x, s.ship.y); ctx.lineTo(reef.x, reef.y); ctx.lineTo(target.x, target.y); ctx.stroke();
  ctx.setLineDash([]);
  for (const site of s.sites) {
    ctx.fillStyle = AMBER;
    ctx.save(); ctx.translate(site.x, site.y); ctx.rotate(Math.PI / 4); ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
    const below = site.id === 'glass-reef';
    text(ctx, site.name, site.x, below ? site.y + 24 : site.y - 12, 10.5, '#ffe2ae', 600, site.x > 790 ? 'right' : 'center');
  }
  for (const p of s.planets) {
    planetBody(ctx, p, 0.72);
    text(ctx, p.name, p.x, p.y + p.r * 0.72 + 18, 13, INK, 800, 'center');
    text(ctx, p.lit ? 'LIGHT LIT' : 'DARK', p.x, p.y + p.r * 0.72 + 33, 9.5, p.lit ? AMBER : MUTED, 700, 'center');
  }
  shipShape(ctx, s.ship.x, s.ship.y, s.ship.angle, 0.95, 0, s.tick);
  text(ctx, 'KESTREL', s.ship.x, s.ship.y - 30, 11, CYAN, 800, 'center');
  text(ctx, 'ATLAS — ALL NINE WORLDS, SIX SITES', 36, 98, 12, MUTED, 700);
  ctx.restore();
  ctx.strokeStyle = EDGE; ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.stroke();

  panel(ctx, 896, 72, 368, 560);
  const px = 914;
  heading(ctx, 'CONTRACTS', px, 98);
  CONTRACTS.forEach((c, i) => {
    const y = 110 + i * 82;
    panel(ctx, px, y, 332, 72, '#0e1e33');
    text(ctx, c.name, px + 14, y + 24, 15, INK, 800);
    text(ctx, c.state, px + 318, y + 24, 11, c.state === 'ACTIVE' ? AMBER : MUTED, 800, 'right');
    text(ctx, c.detail, px + 14, y + 44, 12.5, MUTED, 500);
    text(ctx, `Pays ${c.pay}`, px + 14, y + 62, 12.5, CYAN, 700);
  });
  heading(ctx, 'ROUTE DECISION — TO VESPERINE', px, 368);
  const direct = routeVerdict(s, target);
  const reefDist = Math.hypot(reef.x - s.ship.x, reef.y - s.ship.y)
    + Math.hypot(target.x - reef.x, target.y - reef.y);
  const reefFuel = Math.max(4, Math.round(reefDist / 14));
  const options = [
    { id: 'direct', name: 'A · Direct burn',
      lines: [`${direct.fuelNeed} fuel · ${direct.days} days · no stops`,
        `Arrive with ${direct.reserve} fuel. Storm risk.`] },
    { id: 'reef', name: 'B · Via Glass Reef',
      lines: [`${reefFuel} fuel · ${direct.days + 1} days · Alloy +20 en route`,
        'Arrive able to wake the light.'] },
  ];
  options.forEach((opt, i) => {
    const box = ROUTE_OPTIONS[i];
    const chosen = s.routeChoice === opt.id;
    panel(ctx, box.x, box.y, box.w, box.h, chosen ? '#123650' : '#0e1e33');
    if (chosen) { ctx.strokeStyle = CYAN; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 10); ctx.stroke(); }
    text(ctx, opt.name, box.x + 14, box.y + 26, 15, INK, 800);
    text(ctx, chosen ? 'CHOSEN' : 'click to choose', box.x + box.w - 14, box.y + 26, 11, chosen ? CYAN : FAINT, 800, 'right');
    text(ctx, opt.lines[0], box.x + 14, box.y + 48, 12.5, '#cfe0f2', 500);
    text(ctx, opt.lines[1], box.x + 14, box.y + 68, 12.5, MUTED, 500);
  });
  text(ctx, 'Amber chain = lit lights. Cyan = chosen route.', px, 596, 12, MUTED, 500);
  text(ctx, 'Going further pays more — and costs more.', px, 616, 12, FAINT, 500);
}

function drawSurface(ctx, s) {
  const target = targetPlanet(s);
  panel(ctx, 16, 72, 864, 560, '#0a1428');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.clip();
  sky(ctx, 16, 72, 864, 420, s.tick);
  const glow = ctx.createLinearGradient(0, 330, 0, 500);
  glow.addColorStop(0, 'rgba(125,148,184,0)');
  glow.addColorStop(1, 'rgba(160,190,225,0.4)');
  ctx.fillStyle = glow;
  ctx.fillRect(16, 330, 864, 170);
  planetBody(ctx, { ...target, x: 742, y: 168, r: 44, lit: false }, 1, false);
  text(ctx, 'GLASS MOON OVER VESPERINE', 742, 238, 11, MUTED, 700, 'center');
  // Mountain layers with irregular peaks, then the ice plain.
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(16, base);
    let x = 16;
    let i = 0;
    while (x < 880) {
      const step = 46 + ((i * 37 + seed * 13) % 44);
      const peak = amp * (0.45 + Math.abs(Math.sin(i * 1.93 + seed)) * 0.85);
      ctx.lineTo(x + step / 2, base - peak);
      ctx.lineTo(Math.min(880, x + step), base - amp * 0.18);
      x += step;
      i += 1;
    }
    ctx.lineTo(880, 632); ctx.lineTo(16, 632); ctx.closePath(); ctx.fill();
  };
  ridge(452, 74, '#33486b', 1.7);
  ridge(492, 52, '#49648c', 4.2);
  const ground = ctx.createLinearGradient(0, 492, 0, 632);
  ground.addColorStop(0, '#cfe2f2');
  ground.addColorStop(1, '#7e9cbd');
  ctx.fillStyle = ground;
  ctx.fillRect(16, 492, 864, 140);
  ctx.strokeStyle = 'rgba(70,110,155,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(40 + i * 96, 540 + (i % 3) * 26);
    ctx.lineTo(104 + i * 96, 528 + (i % 3) * 26);
    ctx.stroke();
  }
  // Ruins of the keepers: broken pillars and a lintel.
  ctx.fillStyle = '#5d6d84';
  [[118, 368, 26, 128], [168, 368, 26, 128], [272, 368, 26, 128], [322, 416, 26, 80]].forEach(([x, y, w, h]) => {
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#76879e';
    ctx.fillRect(x - 3, y, w + 6, 9);
    ctx.fillRect(x - 3, y + h - 9, w + 6, 9);
    ctx.fillStyle = '#5d6d84';
  });
  ctx.save();
  ctx.translate(232, 356); ctx.rotate(-0.06);
  ctx.fillStyle = '#687992'; ctx.fillRect(-118, -12, 236, 24);
  ctx.restore();
  text(ctx, 'RUIN OF THE KEEPERS', 232, 332, 11.5, INK, 800, 'center');
  // Choir crystals.
  const crystal = (x, y, h, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x + 11, y); ctx.lineTo(x - 11, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x + 5, y); ctx.lineTo(x, y);
    ctx.closePath(); ctx.fill();
  };
  crystal(548, 512, 86, '#57c8b8');
  crystal(578, 512, 58, '#8fe0d2');
  crystal(524, 512, 46, '#3da894');
  crystal(648, 528, 64, '#7ab8e8');
  crystal(674, 528, 42, '#a8d4f2');
  text(ctx, 'CHOIR CRYSTALS', 560, 408, 11.5, CYAN, 800, 'center');
  // The dark beacon tower the rover must wake.
  ctx.fillStyle = '#46586e';
  ctx.beginPath();
  ctx.moveTo(764, 512); ctx.lineTo(782, 348); ctx.lineTo(806, 348); ctx.lineTo(824, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d728e';
  ctx.fillRect(772, 330, 44, 20);
  ctx.fillStyle = target.lit ? AMBER : '#2c3a4e';
  ctx.beginPath(); ctx.arc(794, 318, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = target.lit ? AMBER : '#7d94b8';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(794, 318, 21, 0, Math.PI * 2); ctx.stroke();
  if (target.lit) {
    ctx.strokeStyle = 'rgba(255,207,122,0.6)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(794, 318); ctx.lineTo(120, 180); ctx.stroke();
  }
  text(ctx, target.lit ? 'VESPERINE BEACON — LIT' : 'VESPERINE BEACON — DARK', 864, 282, 11.5, target.lit ? AMBER : INK, 800, 'right');
  // Rover Kestrel: body, mast, arm, six wheels, headlamp cone.
  const rx = s.rover.x;
  const ry = 540;
  ctx.fillStyle = 'rgba(40,70,105,0.35)';
  ctx.beginPath(); ctx.ellipse(rx, ry + 20, 86, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.20)';
  ctx.beginPath();
  ctx.moveTo(rx + 52 * s.rover.facing, ry - 34);
  ctx.lineTo(rx + 190 * s.rover.facing, ry - 6);
  ctx.lineTo(rx + 190 * s.rover.facing, ry + 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9db4cc';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(rx - 18, ry - 44); ctx.lineTo(rx - 18, ry - 96); ctx.stroke();
  ctx.fillStyle = '#31445e';
  ctx.fillRect(rx - 34, ry - 112, 34, 18);
  ctx.fillStyle = CYAN;
  ctx.beginPath(); ctx.arc(rx - 10, ry - 103, 5, 0, Math.PI * 2); ctx.fill();
  const bodyG = ctx.createLinearGradient(0, ry - 52, 0, ry);
  bodyG.addColorStop(0, '#f4f8fc');
  bodyG.addColorStop(1, '#8aa2bc');
  ctx.fillStyle = bodyG;
  ctx.beginPath(); ctx.roundRect(rx - 58, ry - 52, 116, 40, 9); ctx.fill();
  ctx.fillStyle = '#2c4a68';
  ctx.fillRect(rx - 58, ry - 34, 116, 13);
  text(ctx, 'KESTREL', rx, ry - 24, 11, INK, 800, 'center');
  ctx.fillStyle = '#7ab8e8';
  ctx.fillRect(rx + 26, ry - 47, 20, 8);
  ctx.strokeStyle = '#31445e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(rx + 44 * s.rover.facing, ry - 22);
  ctx.lineTo(rx + 78 * s.rover.facing, ry + 2);
  ctx.lineTo(rx + 98 * s.rover.facing, ry - 8);
  ctx.stroke();
  for (const wx of [-44, 0, 44]) {
    ctx.fillStyle = '#22344c';
    ctx.beginPath(); ctx.arc(rx + wx, ry + 2, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9db4cc';
    ctx.beginPath(); ctx.arc(rx + wx, ry + 2, 7, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'ROVER KESTREL — YOU', rx, ry + 44, 11.5, INK, 800, 'center');
  text(ctx, `SURFACE — ${target.name.toUpperCase()} · ${target.kind.toUpperCase()}`, 36, 98, 12, MUTED, 700);
  ctx.restore();
  ctx.strokeStyle = EDGE; ctx.beginPath(); ctx.roundRect(16, 72, 864, 560, 10); ctx.stroke();

  panel(ctx, 896, 72, 368, 560);
  const px = 914;
  heading(ctx, 'SURFACE FINDS', px, 98);
  text(ctx, 'Gathered this landing', px, 124, 15, INK, 800);
  SURFACE_FINDS.forEach((f, i) => {
    const y = 140 + i * 74;
    panel(ctx, px, y, 332, 64, '#0e1e33');
    text(ctx, f.name, px + 14, y + 25, 14.5, INK, 800);
    text(ctx, f.value, px + 318, y + 25, 12.5, CYAN, 800, 'right');
    text(ctx, f.detail, px + 14, y + 47, 12.5, MUTED, 500);
  });
  heading(ctx, 'ROVER STATUS', px, 462);
  bar(ctx, px, 486, 332, 'Battery', 71, 100, CYAN);
  bar(ctx, px, 518, 332, 'Sample bay', 58, 100, AMBER);
  bar(ctx, px, 550, 332, 'Oxygen', s.oxygen, 100, '#8fd0ff');
  text(ctx, 'Cold -61° · wind 14 u/s · ice is singing.', px, 596, 12.5, MUTED, 500);
  text(ctx, 'Press E at the beacon to wake it (Alloy 10).', px, 618, 12.5, AMBER, 700);
}

function drawHarbor(ctx, s) {
  panel(ctx, 16, 72, 1248, 340, '#07111f');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(16, 72, 1248, 340, 10); ctx.clip();
  sky(ctx, 16, 72, 1248, 340, s.tick);
  const cx = 470;
  const cy = 242;
  // Dock ring with spokes, lights and docking arms.
  ctx.strokeStyle = '#7d94b8';
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(cx, cy, 128, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#49648c';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 102, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + s.tick * 0.03;
    ctx.strokeStyle = '#5d728e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    ctx.lineTo(cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? AMBER : CYAN;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#31445e';
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
  shipShape(ctx, cx, cy, 0, 2.7, 0, s.tick);
  text(ctx, 'KESTREL, DOCKED', cx, cy + 156, 12, CYAN, 800, 'center');
  // Dock arm and a moored pod fill the harbour's west side.
  ctx.strokeStyle = '#49648c';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(196, 128); ctx.lineTo(196, 330); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(196, 168); ctx.lineTo(268, 168); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(196, 262); ctx.lineTo(262, 262); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? AMBER : CYAN;
    ctx.beginPath(); ctx.arc(196, 146 + i * 42, 4, 0, Math.PI * 2); ctx.fill();
  }
  shipShape(ctx, 292, 168, 0, 1.05, 0, s.tick);
  shipShape(ctx, 286, 262, 0, 0.85, 0, s.tick);
  text(ctx, 'DOCK ARM 3', 196, 116, 10.5, MUTED, 700, 'center');
  text(ctx, 'SILENT DOCK — HARBOR OF THE GLASS REACH', 36, 98, 12, MUTED, 700);
  // Crates and a fuel line along the dock floor.
  [[86, 338], [132, 338], [109, 304], [700, 338], [746, 338]].forEach(([x, y], i) => {
    ctx.fillStyle = i % 2 ? '#49648c' : '#5d728e';
    ctx.fillRect(x, y, 42, 34);
    ctx.strokeStyle = '#2c3f58'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 42, 34);
  });
  text(ctx, 'ALLOY CRATES', 128, 392, 10.5, MUTED, 700, 'center');
  ctx.strokeStyle = 'rgba(110,231,216,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(792, 368); ctx.quadraticCurveTo(660, 322, cx + 52, cy + 24);
  ctx.stroke();
  text(ctx, 'FUEL LINE', 792, 392, 10.5, CYAN, 700, 'center');
  ctx.restore();
  ctx.strokeStyle = EDGE; ctx.beginPath(); ctx.roundRect(16, 72, 1248, 340, 10); ctx.stroke();
  // Harbour services card inside the scene, right side.
  panel(ctx, 896, 92, 348, 300, 'rgba(13,27,46,0.95)');
  heading(ctx, 'HARBOR SERVICES', 914, 120);
  const services = [
    ['Fuel', `${Math.round(s.fuel)} / ${s.fuelMax} — top up at the line`],
    ['Hull', `${Math.round(s.hull)} — dock crew patches free`],
    ['Oxygen', `${Math.round(s.oxygen)} — garden air, sweet`],
    ['Alloy', `${s.alloy} in the hold`],
    ['Data', `${s.data} charts to trade`],
  ];
  services.forEach(([label, detail], i) => {
    const y = 148 + i * 36;
    text(ctx, label, 914, y, 13.5, INK, 800);
    text(ctx, detail, 914, y + 18, 12, MUTED, 500);
  });
  text(ctx, '“Five dark lights left, keeper. Sail well.”', 914, 356, 12.5, AMBER, 600);
  text(ctx, '— Dockmaster Ivo', 914, 376, 12, MUTED, 500);

  s.refits.forEach((refit, i) => {
    const card = REFIT_CARDS[i];
    panel(ctx, card.x, card.y, card.w, card.h, refit.owned ? '#12301f' : '#0e1e33');
    if (refit.owned) { ctx.strokeStyle = '#3fae7a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(card.x, card.y, card.w, card.h, 10); ctx.stroke(); }
    ctx.fillStyle = refit.owned ? '#3fae7a' : CYAN;
    ctx.save();
    ctx.translate(card.x + 26, card.y + 30);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
    text(ctx, refit.owned ? 'FITTED' : 'REFIT', card.x + card.w - 14, card.y + 36, 11,
      refit.owned ? '#7adcae' : MUTED, 800, 'right');
    text(ctx, refit.name, card.x + 14, card.y + 76, 16, INK, 800);
    wrap(ctx, refit.effect, card.w - 28, 12.5).forEach((line, li) => {
      text(ctx, line, card.x + 14, card.y + 100 + li * 18, 12.5, MUTED, 500);
    });
    ctx.fillStyle = 'rgba(110,231,216,0.25)';
    ctx.fillRect(card.x + 14, card.y + 136, card.w - 28, 1);
    text(ctx, refit.owned ? 'Fitted and humming.' : 'Dock crew can fit it today.',
      card.x + 14, card.y + 154, 11.5, FAINT, 500);
    panel(ctx, card.x + 14, card.y + card.h - 46, card.w - 28, 32, refit.owned ? '#17402a' : '#17405a');
    text(ctx, refit.owned ? 'OWNED' : `BUY · ${refit.cost.toUpperCase()}`,
      card.x + card.w / 2, card.y + card.h - 25, 13,
      refit.owned ? '#7adcae' : CYAN, 800, 'center');
  });
}

export function draw(ctx, s, mouse) {
  ctx.fillStyle = '#050d18';
  ctx.fillRect(0, 0, 1280, 720);
  header(ctx, s);
  if (s.view === 'explore') drawExplore(ctx, s, mouse);
  else if (s.view === 'atlas') drawAtlas(ctx, s);
  else if (s.view === 'surface') drawSurface(ctx, s);
  else drawHarbor(ctx, s);
  statusBar(ctx, s);
  if (s.won || s.over) {
    panel(ctx, 340, 250, 600, 190, 'rgba(10,24,40,0.97)');
    text(ctx, s.won ? 'THE HARBOR IS OPEN' : 'THE LOG ENDS', 640, 316, 30, s.won ? AMBER : CORAL, 800, 'center');
    text(ctx, s.won
      ? `All 9 lighthouses lit on day ${Math.floor(s.day)}. Ships can find their way home.`
      : `${s.lights} of 9 lights lit. The dark keeps the rest — this time.`,
      640, 352, 15, INK, 500, 'center');
    text(ctx, 'Press R to sail the Glass Reach again.', 640, 392, 14, CYAN, 700, 'center');
  }
}
