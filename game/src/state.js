// Expedition state and rules: resources, route maths, scanning,
// waking lighthouses, collecting sites and buying refits.
// Rendering and input live elsewhere; this file only decides outcomes.

import { PLANETS, SITES, START_LOG, REFITS } from './world.js';

export function createState() {
  return {
    view: 'explore',           // explore | atlas | surface | harbor
    day: 37, dayLimit: 60,
    fuel: 68, fuelMax: 100,
    oxygen: 74, hull: 82,
    data: 142, alloy: 46,
    lights: 4, lightsTotal: 9,
    ship: { x: 408, y: 452, vx: 26, vy: -14, angle: -0.5, thrust: 0 },
    rover: { x: 330, vx: 0, facing: 1 },
    targetId: 'vesperine',
    routeChoice: 'reef',       // atlas decision: 'direct' | 'reef'
    scan: { active: false, r: 0, max: 210, answered: [] },
    planets: PLANETS.map((p) => ({ ...p })),
    sites: SITES.map((s) => ({ ...s, taken: false })),
    refits: REFITS.map((r) => ({ ...r })),
    log: START_LOG.map((e) => ({ ...e })),
    message: 'Day 37 — Vesperine is dark. The choir is waiting.',
    paused: false, won: false, over: false,
    tick: 0,
  };
}

export function targetPlanet(s) {
  return s.planets.find((p) => p.id === s.targetId) || s.planets[0];
}

// Route maths shown to the player before they commit: distance in
// chart units, fuel the burn will cost, days it will take, verdict.
export function routeVerdict(s, planet) {
  const dx = planet.x - s.ship.x;
  const dy = planet.y - s.ship.y;
  const dist = Math.round(Math.hypot(dx, dy));
  const fuelNeed = Math.max(4, Math.round(dist / 14));
  const days = Math.max(1, Math.round(dist / 150));
  const reserve = s.fuel - fuelNeed;
  const verdict = reserve >= 25 ? 'SAFE' : reserve >= 0 ? 'TIGHT' : 'NOT ENOUGH FUEL';
  return { dist, fuelNeed, days, reserve, verdict };
}

export function pushLog(s, text) {
  s.log.push({ day: Math.floor(s.day), text });
  if (s.log.length > 7) s.log.shift();
}

export function startScan(s) {
  if (s.scan.active || s.over) return;
  s.scan = { active: true, r: 12, max: s.refits[2].owned ? 320 : 210, answered: [] };
  s.message = 'Scan ring out — listening for answers…';
}

// As the ring grows it "answers" for anything it crosses: the find is
// named, logged, and changes what the player should do next.
export function updateScan(s, dt) {
  if (!s.scan.active) return;
  s.scan.r += 72 * dt;
  const near = [...s.planets, ...s.sites];
  for (const body of near) {
    const d = Math.hypot(body.x - s.ship.x, body.y - s.ship.y);
    if (d <= s.scan.r && !s.scan.answered.includes(body.id)) {
      s.scan.answered.push(body.id);
      if (body.find) {
        s.data += 6;
        pushLog(s, `Scan ${body.name}: ${body.find}. Data +6.`);
        s.message = `Scan answer — ${body.name}: ${body.find}.`;
      } else {
        pushLog(s, `Scan ${body.name}: ${body.reward} nearby.`);
        s.message = `Scan answer — ${body.name} (${body.reward}). Worth the detour.`;
      }
    }
  }
  if (s.scan.r >= s.scan.max) {
    s.scan.active = false;
    if (s.scan.answered.length === 0) s.message = 'Scan faded. Nothing answered — move, then scan again.';
  }
}

export function nearestBody(s, list, slack) {
  let best = null;
  let bestD = Infinity;
  for (const b of list) {
    const d = Math.hypot(b.x - s.ship.x, b.y - s.ship.y) - (b.r || 0);
    if (d < bestD) { bestD = d; best = b; }
  }
  return bestD <= slack ? best : null;
}

// E near a dark planet wakes its lighthouse if the alloy is there;
// E near a site collects it. Either way the log records the find.
export function interact(s) {
  if (s.view === 'surface') {
    const p = targetPlanet(s);
    if (!p.lit && s.alloy >= 10) return wake(s, p);
    s.message = p.lit ? `${p.name} already burns bright.` : `Waking ${p.name} needs Alloy 10 — you carry ${s.alloy}.`;
    return;
  }
  const planet = nearestBody(s, s.planets, 46);
  if (planet) {
    s.targetId = planet.id;
    if (!planet.lit && s.alloy >= 10) return wake(s, planet);
    s.view = 'surface';
    s.message = `Landed on ${planet.name}. Drive the rover, gather finds, press E at the beacon.`;
    pushLog(s, `Touchdown ${planet.name} (${planet.kind}).`);
    return;
  }
  const site = nearestBody(s, s.sites.filter((x) => !x.taken), 34);
  if (site) {
    site.taken = true;
    if (site.reward.startsWith('Fuel')) s.fuel = Math.min(s.fuelMax, s.fuel + 22);
    if (site.reward.startsWith('Data')) s.data += site.id === 'choir' ? 24 : 18;
    if (site.reward.startsWith('Alloy')) s.alloy += site.id === 'glass-reef' ? 20 : 16;
    if (site.id === 'silent-dock') { s.view = 'harbor'; s.hull = Math.min(100, s.hull + 18); }
    pushLog(s, `${site.name} claimed: ${site.reward}.`);
    s.message = `${site.name} claimed — ${site.reward}.`;
    return;
  }
  s.message = 'Nothing in reach. Fly closer to a planet or site, then press E.';
}

function wake(s, planet) {
  planet.lit = true;
  s.alloy -= 10;
  s.lights += 1;
  s.data += 20;
  pushLog(s, `${planet.name} LIGHTHOUSE LIT (${s.lights}/9). Data +20.`);
  s.message = `${planet.name} burns again — ${s.lights} of 9 lights. The harbour grows.`;
  const next = s.planets.find((p) => !p.lit);
  if (next) s.targetId = next.id;
  if (s.lights >= s.lightsTotal) { s.won = true; s.message = 'All 9 lighthouses lit. The Glass Harbor is open.'; }
}

export function buyRefit(s, refit) {
  if (refit.owned) { s.message = `${refit.name} is already fitted.`; return; }
  const [currency, amountText] = refit.cost.split(' ');
  const amount = Number(amountText);
  const purse = currency === 'Alloy' ? 'alloy' : 'data';
  if (s[purse] < amount) { s.message = `${refit.name} costs ${refit.cost} — not enough ${currency} yet.`; return; }
  s[purse] -= amount;
  refit.owned = true;
  if (refit.id === 'tank') { s.fuelMax = 140; s.fuel += 20; }
  if (refit.id === 'plating') s.hull = Math.min(140, s.hull + 40);
  if (refit.id === 'keel') s.hull = 100;
  pushLog(s, `Refit fitted: ${refit.name}.`);
  s.message = `${refit.name} fitted at Silent Dock.`;
}

// One physics step: thrust burns fuel, drift carries the ship,
// oxygen and the calendar tick down. Going further costs more —
// that pressure is the game.
export function stepExpedition(s, dt, keys) {
  if (s.paused || s.over) return;
  s.tick += dt;
  s.day += dt / 45;
  s.oxygen = Math.max(0, s.oxygen - dt * (s.refits[4].owned ? 0.11 : 0.22));
  if (s.view === 'explore') {
    const power = s.refits[0].owned ? 150 : 112;
    let ax = 0; let ay = 0;
    if (keys.has('a') || keys.has('arrowleft')) ax -= power;
    if (keys.has('d') || keys.has('arrowright')) ax += power;
    if (keys.has('w') || keys.has('arrowup')) ay -= power;
    if (keys.has('s') || keys.has('arrowdown')) ay += power;
    s.ship.thrust = (ax || ay) && s.fuel > 0 ? 1 : 0;
    if (s.ship.thrust) {
      s.ship.vx += ax * dt;
      s.ship.vy += ay * dt;
      s.fuel = Math.max(0, s.fuel - dt * 2.4);
    }
    s.ship.vx *= 0.995;
    s.ship.vy *= 0.995;
    s.ship.x += s.ship.vx * dt;
    s.ship.y += s.ship.vy * dt;
    if (s.ship.x < 36 || s.ship.x > 862) { s.ship.x = Math.max(36, Math.min(862, s.ship.x)); s.ship.vx *= -0.45; }
    if (s.ship.y < 92 || s.ship.y > 614) { s.ship.y = Math.max(92, Math.min(614, s.ship.y)); s.ship.vy *= -0.45; }
    updateScan(s, dt);
  }
  if (s.view === 'surface') {
    let drive = 0;
    if (keys.has('a') || keys.has('arrowleft')) drive -= 1;
    if (keys.has('d') || keys.has('arrowright')) drive += 1;
    s.rover.vx += drive * 260 * dt;
    s.rover.vx *= 0.92;
    s.rover.x = Math.max(90, Math.min(800, s.rover.x + s.rover.vx * dt));
    if (drive) s.rover.facing = drive;
  }
  if (s.day >= s.dayLimit && !s.won) { s.over = true; s.message = 'Day 60. The dark keeps the rest — press R to sail again.'; }
  if (s.oxygen <= 0 && !s.won) { s.over = true; s.message = 'Oxygen gone. The log ends here — press R to sail again.'; }
}
