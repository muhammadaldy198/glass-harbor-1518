// Glass Harbor — wake 9 Lighthouses in 60 days.
// Entry point: owns the canvas, the expedition holder and the frame
// loop. World data, rules, rendering and input each live in their
// own module; this file only wires them together and keeps time.

import { createState, stepExpedition, startScan } from './state.js';
import { draw } from './render.js';
import { bindInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// The expedition is already under way: day 37, four lights lit,
// and a first scan ring rolling out toward Vesperine.
const holder = { state: createState() };
startScan(holder.state);
holder.state.message = 'Day 37 — scan out. Vesperine is dark; the choir is waiting.';

// Every frame is a small promise: drift, decide, discover, relight.
const { keys, mouse } = bindInput(canvas, holder);
canvas.focus();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  stepExpedition(holder.state, dt, keys);
  draw(ctx, holder.state, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
