// state.js — Coral Tide Garden: the whole game state in one place.
// One clear job: create it, hold it, nothing else.

'use strict';

// Three terraces by the sea, four beds each. A bed is:
// { crop: null | cropId, progress: 0..1, water: 0..2, compost: 0..2, plantedDay }
function emptyBed() {
  return { crop: null, progress: 0, water: 0, compost: 0, plantedDay: 0 };
}

function newGame() {
  const beds = [];
  for (let t = 0; t < 3; t++) {
    const row = [];
    for (let c = 0; c < 4; c++) row.push(emptyBed());
    beds.push(row);
  }
  return {
    day: 1,
    coins: 24,
    harvested: 0,          // crops harvested in total
    harvestLog: [],        // { crop, coins, day } newest last
    seeds: { kale: 4, glasswort: 3, bean: 2, melon: 1 },
    tool: 'can',           // can | trowel | compost | basket
    seed: 'kale',          // selected seed for the trowel
    beds,
    message: 'Welcome to Coral Tide Garden. Pick a seed, plant it, water it.',
    lastGrowth: null,      // overnight report shown after End Day
    won: false,
  };
}

// A rich mid-game state for the cover screenshot: beds at several stages,
// the watering can in hand, full inventories, day 5 on the tide chart.
function coverState() {
  const s = newGame();
  s.day = 5;
  s.coins = 47;
  s.harvested = 6;
  s.harvestLog = [
    { crop: 'kale', coins: 6, day: 3 },
    { crop: 'kale', coins: 6, day: 3 },
    { crop: 'glasswort', coins: 12, day: 4 },
  ];
  s.seeds = { kale: 5, glasswort: 3, bean: 2, melon: 1 };
  s.tool = 'can';
  s.seed = 'glasswort';
  // Terrace 0 (high, dry): sprout + young kale, one ready glasswort.
  s.beds[0][0] = { crop: 'kale', progress: 0.25, water: 2, compost: 1, plantedDay: 5 };
  s.beds[0][1] = { crop: 'kale', progress: 0.6, water: 1, compost: 0, plantedDay: 4 };
  s.beds[0][2] = { crop: 'glasswort', progress: 1, water: 2, compost: 2, plantedDay: 3 };
  s.beds[0][3] = { crop: 'bean', progress: 0.45, water: 1, compost: 1, plantedDay: 4 };
  // Terrace 1 (mid): young melon, sprouting bean, empty bed waiting.
  s.beds[1][0] = { crop: 'melon', progress: 0.35, water: 2, compost: 2, plantedDay: 2 };
  s.beds[1][1] = { crop: 'bean', progress: 0.15, water: 1, compost: 0, plantedDay: 5 };
  s.beds[1][2] = { crop: 'glasswort', progress: 0.8, water: 2, compost: 1, plantedDay: 3 };
  // Terrace 2 (low, wet): ready kale, young glasswort, sprouting melon.
  s.beds[2][0] = { crop: 'kale', progress: 1, water: 1, compost: 0, plantedDay: 4 };
  s.beds[2][1] = { crop: 'glasswort', progress: 0.5, water: 2, compost: 0, plantedDay: 4 };
  s.beds[2][2] = { crop: 'melon', progress: 0.2, water: 2, compost: 1, plantedDay: 4 };
  s.beds[2][3] = { crop: 'bean', progress: 0.9, water: 1, compost: 2, plantedDay: 2 };
  s.message = 'Day 5 — Low tide. Water carries into tomorrow; Spring Tide comes on Day 7.';
  return s;
}

// A harvest moment: three crops glowing READY on a Spring Tide morning.
function harvestState() {
  const s = newGame();
  s.day = 7;
  s.coins = 58;
  s.harvested = 9;
  s.harvestLog = [
    { crop: 'kale', coins: 9, day: 6 },
    { crop: 'glasswort', coins: 12, day: 6 },
    { crop: 'kale', coins: 6, day: 5 },
    { crop: 'bean', coins: 18, day: 5 },
  ];
  s.seeds = { kale: 3, glasswort: 2, bean: 1, melon: 0 };
  s.tool = 'basket';
  s.seed = 'melon';
  s.beds[0][0] = { crop: 'melon', progress: 1, water: 1, compost: 2, plantedDay: 2 };
  s.beds[0][1] = { crop: 'glasswort', progress: 1, water: 2, compost: 1, plantedDay: 4 };
  s.beds[0][2] = { crop: 'bean', progress: 0.7, water: 1, compost: 1, plantedDay: 5 };
  s.beds[0][3] = { crop: 'kale', progress: 1, water: 0, compost: 0, plantedDay: 6 };
  s.beds[1][0] = { crop: 'kale', progress: 0.4, water: 2, compost: 0, plantedDay: 7 };
  s.beds[1][1] = { crop: 'glasswort', progress: 0.55, water: 1, compost: 1, plantedDay: 6 };
  s.beds[2][2] = { crop: 'bean', progress: 0.3, water: 2, compost: 0, plantedDay: 7 };
  s.beds[2][3] = { crop: 'melon', progress: 0.5, water: 2, compost: 2, plantedDay: 4 };
  s.message = 'Spring Tide! Harvest the glowing crops — the melon pays double today.';
  return s;
}

// Season turn: day 8, Sunspire begins, calendar shows the new boost.
function seasonState() {
  const s = newGame();
  s.day = 8;
  s.coins = 73;
  s.harvested = 12;
  s.seeds = { kale: 2, glasswort: 4, bean: 2, melon: 1 };
  s.tool = 'trowel';
  s.seed = 'glasswort';
  s.beds[0][0] = { crop: 'glasswort', progress: 0.3, water: 2, compost: 1, plantedDay: 8 };
  s.beds[0][1] = { crop: 'kale', progress: 0.65, water: 1, compost: 0, plantedDay: 7 };
  s.beds[0][2] = { crop: 'bean', progress: 0.85, water: 1, compost: 2, plantedDay: 5 };
  s.beds[1][0] = { crop: 'melon', progress: 0.6, water: 2, compost: 2, plantedDay: 4 };
  s.beds[1][1] = { crop: 'glasswort', progress: 0.15, water: 1, compost: 0, plantedDay: 8 };
  s.beds[2][0] = { crop: 'kale', progress: 1, water: 1, compost: 0, plantedDay: 7 };
  s.beds[2][3] = { crop: 'bean', progress: 0.4, water: 2, compost: 1, plantedDay: 7 };
  s.message = 'Season turns: Sunspire begins — Glasswort pays +50% all week.';
  s.lastGrowth = 'Overnight: 3 crops grew on the Spring Tide, 1 ripened.';
  return s;
}
