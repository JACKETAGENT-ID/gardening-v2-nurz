// rules.js — Coral Tide Garden: the rules of planting, watering and days.
// One clear job: every action the player can take, and what a night does.

'use strict';

// Plant the selected seed in an empty bed. Returns a message for the player.
function plantSeed(state, row, col) {
  const bed = state.beds[row][col];
  if (bed.crop) return 'That bed is already planted.';
  const crop = CROPS[state.seed];
  if (state.seeds[state.seed] <= 0) return 'Out of ' + crop.name + ' seeds — buy more below.';
  state.seeds[state.seed] -= 1;
  state.beds[row][col] = { crop: state.seed, progress: 0, water: 0, compost: 0, plantedDay: state.day };
  return crop.name + ' planted. Water it — wet soil keeps working tomorrow.';
}

// Water a planted bed. Water level 0..2; it carries into the next day.
function waterBed(state, row, col) {
  const bed = state.beds[row][col];
  if (!bed.crop) return 'Nothing to water here yet — plant a seed first.';
  if (bed.water >= 2) return 'This soil is soaked already.';
  bed.water += 1;
  return CROPS[bed.crop].name + ' watered (' + bed.water + '/2). Water carries to tomorrow.';
}

// Compost a planted bed. Compost level 0..2; it stays in the soil until harvest.
function compostBed(state, row, col) {
  const bed = state.beds[row][col];
  if (!bed.crop) return 'Compost feeds a planted crop — pick a bed with one.';
  if (bed.compost >= 2) return 'This soil is rich enough already.';
  bed.compost += 1;
  return 'Compost added (' + bed.compost + '/2). Rich soil grows faster all week.';
}

// Harvest a ripe crop. Season boost applies at harvest time.
function harvestBed(state, row, col) {
  const bed = state.beds[row][col];
  if (!bed.crop) return 'Nothing grows here yet.';
  if (bed.progress < 1) return CROPS[bed.crop].name + ' is not ripe yet — let it grow.';
  const crop = CROPS[bed.crop];
  const coins = harvestValue(crop, state.day);
  state.coins += coins;
  state.harvested += 1;
  state.harvestLog.push({ crop: bed.crop, coins, day: state.day });
  state.beds[row][col] = emptyBed();
  if (state.coins >= GOAL_COINS && !state.won) {
    state.won = true;
    return 'Harvested ' + crop.name + ' for ' + coins + ' coins — GOAL REACHED: ' + GOAL_COINS + ' coins!';
  }
  return 'Harvested ' + crop.name + ' for ' + coins + ' coins.';
}

// Buy 3 seeds of the selected kind.
function buySeeds(state) {
  const crop = CROPS[state.seed];
  const cost = crop.seedCost * 3;
  if (state.coins < cost) return 'Not enough coins — ' + cost + ' needed for 3 ' + crop.name + ' seeds.';
  state.coins -= cost;
  state.seeds[state.seed] += 3;
  return 'Bought 3 ' + crop.name + ' seeds for ' + cost + ' coins.';
}

// One night of growth for a single bed. Returns how much it grew (0..1).
function growBed(bed, day) {
  if (!bed.crop) return 0;
  const crop = CROPS[bed.crop];
  let rate = 0.5; // base overnight growth, in fractions of the crop's days
  rate += bed.water * 0.35; // wet soil works: water carries between days
  rate += bed.compost * 0.25; // rich soil keeps feeding
  rate *= tideGrowth(crop, day); // the tide chart is the season calendar
  const gain = rate / crop.days;
  bed.progress = Math.min(1, bed.progress + gain);
  // Water dries one step overnight; compost stays in the soil.
  bed.water = Math.max(0, bed.water - 1);
  return gain;
}

// End the day: every bed grows overnight, then tomorrow begins.
function endDay(state) {
  let grew = 0;
  let ripened = 0;
  for (let r = 0; r < state.beds.length; r++) {
    for (let c = 0; c < state.beds[r].length; c++) {
      const bed = state.beds[r][c];
      const wasRipe = bed.crop && bed.progress >= 1;
      const gain = growBed(bed, state.day);
      if (gain > 0) grew++;
      if (bed.crop && bed.progress >= 1 && !wasRipe) ripened++;
    }
  }
  const tide = tideForDay(state.day + 1);
  const season = seasonForDay(state.day + 1);
  state.day += 1;
  const seasonTurned = (state.day - 1) % DAYS_PER_SEASON === 0;
  state.lastGrowth = 'Overnight: ' + grew + ' crop' + (grew === 1 ? '' : 's') + ' grew, ' +
    ripened + ' ripened.' + (seasonTurned ? ' Season turns: ' + season.name + ' begins.' : '');
  state.message = 'Day ' + state.day + ' — ' + tide.label + ' tide. ' +
    season.name + ' favours ' + CROPS[season.boost].name + ' (+50%).';
  return state.lastGrowth;
}
