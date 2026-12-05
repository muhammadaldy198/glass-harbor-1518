// Keyboard and mouse: view switching, thrust keys, scanning,
// interacting, and clicking tabs, planets, routes and refit cards.
// Input only reports intent — state.js decides what it means.

import { TABS, REFIT_CARDS, ROUTE_OPTIONS } from './render.js';
import { startScan, interact, buyRefit, createState } from './state.js';

export function bindInput(canvas, holder) {
  const keys = new Set();
  const mouse = { x: 762, y: 368, inside: false };

  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };
  const hit = (box, p) => p.x >= box.x && p.x <= box.x + box.w && p.y >= box.y && p.y <= box.y + box.h;

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x; mouse.y = p.y; mouse.inside = true;
    const s = holder.state;
    if (s.view === 'explore') s.ship.angle = Math.atan2(p.y - s.ship.y, p.x - s.ship.x);
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

  canvas.addEventListener('click', (event) => {
    const s = holder.state;
    const p = toCanvas(event);
    canvas.focus();
    for (const tab of TABS) {
      if (hit(tab, p)) { s.view = tab.id; return; }
    }
    if (s.view === 'explore') {
      const planet = s.planets.find((pl) => Math.hypot(pl.x - p.x, pl.y - p.y) <= pl.r + 16);
      if (planet) {
        s.targetId = planet.id;
        s.message = `Route plotted to ${planet.name} (${planet.kind}).`;
      }
    } else if (s.view === 'atlas') {
      for (const option of ROUTE_OPTIONS) {
        if (hit(option, p)) {
          s.routeChoice = option.id;
          s.message = option.id === 'reef'
            ? 'Route B chosen — Glass Reef first, then Vesperine.'
            : 'Route A chosen — direct burn to Vesperine.';
        }
      }
    } else if (s.view === 'harbor') {
      REFIT_CARDS.forEach((card, i) => {
        if (hit(card, p)) buyRefit(s, s.refits[i]);
      });
    }
  });

  window.addEventListener('keydown', (event) => {
    const s = holder.state;
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
    keys.add(key === ' ' ? 'space' : key);
    if (key === '1') s.view = 'explore';
    else if (key === '2') s.view = 'atlas';
    else if (key === '3') s.view = 'surface';
    else if (key === '4') s.view = 'harbor';
    else if (key === ' ') startScan(s);
    else if (key === 'e') interact(s);
    else if (key === 'p') s.paused = !s.paused;
    else if (key === 'r') holder.state = createState();
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    keys.delete(key === ' ' ? 'space' : key);
  });

  return { keys, mouse };
}
