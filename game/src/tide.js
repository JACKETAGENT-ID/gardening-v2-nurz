// tide.js — Coral Tide Garden: crops, seasons and the tide chart.
// One clear job: every number the rules use, nothing else.

'use strict';

// Four salt-tolerant crops. days = base days to maturity at growth 1.0.
// value = coins paid at harvest. tide = which tide each crop loves.
const CROPS = {
  kale: {
    id: 'kale', name: 'Sea Kale', days: 2, value: 6, seedCost: 2,
    tide: 'low', blurb: 'Fast and steady, happy on the dry terrace.',
    sprout: '#7ec850', leaf: '#4da34d', fruit: '#b8e986',
  },
  glasswort: {
    id: 'glasswort', name: 'Glasswort', days: 3, value: 12, seedCost: 4,
    tide: 'high', blurb: 'Crisp salt stems; surges on a high tide.',
    sprout: '#5ec8a0', leaf: '#2fae7d', fruit: '#8ff0c8',
  },
  bean: {
    id: 'bean', name: 'Coral Bean', days: 4, value: 18, seedCost: 6,
    tide: 'mid', blurb: 'Slow coral pods; compost makes them sing.',
    sprout: '#e88a5a', leaf: '#d95f43', fruit: '#ff9d7a',
  },
  melon: {
    id: 'melon', name: 'Tide Melon', days: 6, value: 32, seedCost: 10,
    tide: 'spring', blurb: 'The big one: ripens twice as fast on a Spring Tide.',
    sprout: '#6fb7e8', leaf: '#3f8fd2', fruit: '#a8d8f8',
  },
};
const CROP_ORDER = ['kale', 'glasswort', 'bean', 'melon'];

// The tide chart is the season calendar: a 7-day cycle, then the season turns.
// tide heights: 0 low, 1 mid, 2 high, 3 spring (the big tide, day 7).
const TIDE_CYCLE = [
  { day: 1, tide: 'low', height: 0, label: 'Low' },
  { day: 2, tide: 'mid', height: 1, label: 'Mid' },
  { day: 3, tide: 'high', height: 2, label: 'High' },
  { day: 4, tide: 'mid', height: 1, label: 'Mid' },
  { day: 5, tide: 'low', height: 0, label: 'Low' },
  { day: 6, tide: 'high', height: 2, label: 'High' },
  { day: 7, tide: 'spring', height: 3, label: 'Spring' },
];

// Seasons turn every 7 days; each season one crop pays +50% at harvest.
const SEASONS = [
  { id: 'springtide', name: 'Springtide', boost: 'kale', tint: '#bfe8c9' },
  { id: 'sunspire', name: 'Sunspire', boost: 'glasswort', tint: '#ffe9a8' },
  { id: 'emberfall', name: 'Emberfall', boost: 'bean', tint: '#ffc4a3' },
  { id: 'frosthollow', name: 'Frosthollow', boost: 'melon', tint: '#cfe8ff' },
];

const DAYS_PER_SEASON = 7;
const GOAL_COINS = 150;
const GOAL_DAY = 28;

// Day numbers are 1-based. dayInCycle 1..7 picks the tide row.
function tideForDay(day) {
  return TIDE_CYCLE[(day - 1) % DAYS_PER_SEASON];
}

function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

// Growth multiplier for one crop on one day: tide love + spring-tide surge.
function tideGrowth(crop, day) {
  const tide = tideForDay(day);
  let m = 1.0;
  if (tide.tide === crop.tide) m += 0.5; // the crop's favourite tide
  if (tide.tide === 'spring') m += 0.5; // the big tide lifts everything
  if (crop.id === 'melon' && tide.tide === 'spring') m += 0.5; // melon doubles down
  return m;
}

// Harvest value: season boost pays +50% when the crop is the season's pick.
function harvestValue(crop, day) {
  const season = seasonForDay(day);
  const base = crop.value;
  return season.boost === crop.id ? Math.round(base * 1.5) : base;
}
