// boot.js — Coral Tide Garden: boot, HUD refresh and screenshot presets.
// One clear job: start the game, keep the side panels true, pose the shots.

'use strict';

const canvas = document.getElementById('garden');
const $ = (id) => document.getElementById(id);

// Pick the starting state: a screenshot preset, or a fresh game.
function startingState() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'cover') return coverState();
  if (shot === 'harvest') return harvestState();
  if (shot === 'season') return seasonState();
  return newGame();
}

const state = startingState();

// The tide calendar: 7 day-cells, today ringed, heights drawn as bars.
function renderCalendar() {
  const cal = $('calendar');
  cal.innerHTML = '';
  const season = seasonForDay(state.day);
  const cycleDay = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  for (const t of TIDE_CYCLE) {
    const cell = document.createElement('div');
    cell.className = 'tide-cell' + (t.day === cycleDay ? ' today' : '');
    const barH = 8 + t.height * 9;
    cell.innerHTML =
      '<div class="tide-day">D' + (state.day - cycleDay + t.day) + '</div>' +
      '<div class="tide-bar" style="height:' + barH + 'px"></div>' +
      '<div class="tide-label">' + t.label + '</div>';
    cal.appendChild(cell);
  }
  $('season-name').textContent = season.name;
  $('season-boost').textContent = CROPS[season.boost].name + ' pays +50% this season';
}

function renderInventory() {
  const seeds = $('seed-list');
  seeds.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('button');
    row.className = 'seed-row' + (state.seed === id ? ' picked' : '');
    row.dataset.seed = id;
    row.innerHTML =
      '<span class="seed-dot" style="background:' + crop.leaf + '"></span>' +
      '<span class="seed-name">' + crop.name + '</span>' +
      '<span class="seed-count">x' + state.seeds[id] + '</span>' +
      '<span class="seed-meta">' + crop.days + 'd · ' + crop.value + 'c</span>';
    row.addEventListener('click', () => {
      state.seed = id;
      state.tool = 'trowel';
      state.message = crop.name + ' seed picked — ' + crop.blurb;
      refresh(null);
    });
    seeds.appendChild(row);
  }
  const harv = $('harvest-list');
  harv.innerHTML = '';
  const recent = state.harvestLog.slice(-4).reverse();
  if (recent.length === 0) {
    harv.innerHTML = '<div class="harvest-empty">Nothing harvested yet — ripe crops glow gold.</div>';
  } else {
    for (const h of recent) {
      const div = document.createElement('div');
      div.className = 'harvest-row';
      div.innerHTML = '<span>' + CROPS[h.crop].name + '</span><span>Day ' + h.day + '</span><span>+' + h.coins + ' coins</span>';
      harv.appendChild(div);
    }
  }
  $('harvest-total').textContent = state.harvested + ' crops · ' + state.coins + ' coins banked';
}

function renderTools() {
  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.classList.toggle('in-hand', btn.dataset.tool === state.tool);
    const tag = btn.querySelector('.in-hand-tag');
    if (tag) tag.textContent = btn.dataset.tool === state.tool ? 'IN HAND' : '';
  });
}

function refresh(hover) {
  const tide = tideForDay(state.day);
  const season = seasonForDay(state.day);
  $('day-label').textContent = 'Day ' + state.day + ' / ' + GOAL_DAY;
  $('coins-label').textContent = state.coins + ' coins';
  $('tide-label').textContent = tide.label + ' Tide';
  $('season-label').textContent = season.name;
  $('goal-label').textContent = state.won
    ? 'Goal reached!'
    : 'Goal: ' + GOAL_COINS + ' coins by Day ' + GOAL_DAY + ' (' + (GOAL_COINS - state.coins) + ' to go)';
  $('message').textContent = state.message;
  $('overnight').textContent = state.lastGrowth || '';
  $('buy-seeds').textContent = 'Buy 3 ' + CROPS[state.seed].name + ' seeds (' + CROPS[state.seed].seedCost * 3 + ' coins)';
  renderCalendar();
  renderInventory();
  renderTools();
  drawGarden(canvas, state, hover);
}

bindControls(canvas, state, refresh);
refresh(null);
window.__shotReady = true;
