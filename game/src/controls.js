// controls.js — Coral Tide Garden: mouse and keyboard.
// One clear job: turn clicks and keys into rules calls, then refresh the HUD.

'use strict';

const TOOLS = [
  { id: 'can', key: '1', name: 'Watering Can', hint: 'Click a planted bed to water it.' },
  { id: 'trowel', key: '2', name: 'Trowel', hint: 'Click an empty bed to plant the chosen seed.' },
  { id: 'compost', key: '3', name: 'Compost', hint: 'Click a planted bed to enrich its soil.' },
  { id: 'basket', key: '4', name: 'Harvest Basket', hint: 'Click a glowing READY crop to harvest it.' },
];
const SEED_KEYS = { q: 'kale', w: 'glasswort', e: 'bean', r: 'melon' };

function toolById(id) {
  return TOOLS.find((t) => t.id === id);
}

// Apply the current tool to one bed; returns the message to show.
function useToolOnBed(state, row, col) {
  if (state.tool === 'can') return waterBed(state, row, col);
  if (state.tool === 'trowel') return plantSeed(state, row, col);
  if (state.tool === 'compost') return compostBed(state, row, col);
  return harvestBed(state, row, col);
}

// Which bed (if any) sits under canvas point (x, y)?
function bedAt(x, y) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const b = bedRect(r, c);
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return { row: r, col: c };
    }
  }
  return null;
}

// Wire up every control: canvas clicks, tool and seed buttons, keys, End Day.
function bindControls(canvas, state, refresh) {
  let hover = null;
  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    hover = { x: (ev.clientX - rect.left) * (canvas.width / rect.width), y: (ev.clientY - rect.top) * (canvas.height / rect.height) };
    refresh(hover);
  });
  canvas.addEventListener('mouseleave', () => { hover = null; refresh(null); });
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    const bed = bedAt(x, y);
    if (!bed) return;
    state.message = useToolOnBed(state, bed.row, bed.col);
    state.lastGrowth = null;
    refresh(hover);
  });

  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tool = btn.dataset.tool;
      state.message = toolById(state.tool).name + ' in hand. ' + toolById(state.tool).hint;
      refresh(hover);
    });
  });
  document.querySelectorAll('[data-seed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.seed = btn.dataset.seed;
      state.tool = 'trowel';
      state.message = CROPS[state.seed].name + ' seed picked — ' + CROPS[state.seed].blurb;
      refresh(hover);
    });
  });
  document.getElementById('buy-seeds').addEventListener('click', () => {
    state.message = buySeeds(state);
    refresh(hover);
  });
  document.getElementById('end-day').addEventListener('click', () => {
    endDay(state);
    refresh(hover);
  });

  document.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key === k);
    if (tool) {
      state.tool = tool.id;
      state.message = tool.name + ' in hand. ' + tool.hint;
      refresh(hover);
      return;
    }
    if (SEED_KEYS[k]) {
      state.seed = SEED_KEYS[k];
      state.tool = 'trowel';
      state.message = CROPS[state.seed].name + ' seed picked — ' + CROPS[state.seed].blurb;
      refresh(hover);
      return;
    }
    if (k === 'enter' || k === ' ') {
      ev.preventDefault();
      endDay(state);
      refresh(hover);
    }
  });
}
