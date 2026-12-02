// draw.js — Coral Tide Garden: everything drawn on the garden canvas.
// One clear job: paint the sea, the terraces, the beds and the crops.

'use strict';

const TILE = 104;      // bed tile size in px
const GAP = 40;        // room between terraces for the terrace label strip
const PAD = 18;
const TOP_OFF = 26;    // label strip above the first terrace

// Where each bed sits on the canvas (3 terraces x 4 beds).
function bedRect(row, col) {
  return {
    x: PAD + col * (TILE + GAP),
    y: PAD + TOP_OFF + row * (TILE + GAP),
    w: TILE,
    h: TILE,
  };
}

function drawGarden(canvas, state, hover) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  // Sky-to-sea gradient: coral dawn over a teal sea.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#ffe3c2');
  sky.addColorStop(0.45, '#bfe8dd');
  sky.addColorStop(1, '#2e8fa3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // The sea along the bottom, with three slow wave lines.
  ctx.fillStyle = '#1f7d92';
  ctx.fillRect(0, H - 64, W, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const y = H - 52 + i * 18;
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x + i * 90) / 46) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // A little sun over the water, clear of the terrace bands.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(W - 58, 58, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.35)';
  ctx.beginPath();
  ctx.arc(W - 58, 58, 38, 0, Math.PI * 2);
  ctx.fill();

  // Terrace labels down the left edge.
  const terraces = ['High terrace — dry', 'Mid terrace', 'Low terrace — wet'];
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  for (let r = 0; r < 3; r++) {
    // Sandy terrace band behind the row, with a label strip on top.
    const rowTop = PAD + TOP_OFF + r * (TILE + GAP);
    ctx.fillStyle = r === 0 ? '#e8c98f' : r === 1 ? '#dfc083' : '#d4b478';
    const bandY = rowTop - TOP_OFF;
    roundRect(ctx, PAD - 8, bandY, 4 * TILE + 3 * GAP + 16, TILE + TOP_OFF + 8, 14);
    ctx.fill();
    ctx.fillStyle = '#7a5a2e';
    ctx.textAlign = 'left'; // drawBed sets 'center' for READY pills; reset it here
    ctx.fillText(terraces[r], PAD + 2, bandY + 12);
    for (let c = 0; c < 4; c++) {
      drawBed(ctx, state, r, c, hover);
    }
  }
  // Watering can in hand: drawn at the mouse when the can is the tool.
  if (state.tool === 'can' && hover) {
    drawWateringCan(ctx, hover.x, hover.y);
  }
}

function drawBed(ctx, state, row, col) {
  const bed = state.beds[row][col];
  const r = bedRect(row, col);
  // Soil: darker and wetter-looking with water level.
  const wet = bed.water;
  ctx.fillStyle = wet === 2 ? '#5d3f22' : wet === 1 ? '#6e4a28' : '#8a6136';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // Compost flecks in rich soil.
  if (bed.compost > 0) {
    ctx.fillStyle = '#3f7d3a';
    for (let i = 0; i < bed.compost * 3; i++) {
      const fx = r.x + 14 + ((i * 37 + row * 11 + col * 7) % (r.w - 28));
      const fy = r.y + r.h - 12 - ((i * 23) % 18);
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Water sheen on wet soil.
  if (wet > 0) {
    ctx.fillStyle = 'rgba(90,160,220,' + (wet === 2 ? 0.45 : 0.25) + ')';
    roundRect(ctx, r.x + 6, r.y + r.h - 22, r.w - 12, 14, 7);
    ctx.fill();
  }
  if (!bed.crop) {
    // Empty bed: faint furrows invite planting.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + (i * r.h) / 4);
      ctx.lineTo(r.x + r.w - 12, r.y + (i * r.h) / 4);
      ctx.stroke();
    }
    return;
  }
  const crop = CROPS[bed.crop];
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 14;
  const ripe = bed.progress >= 1;
  // Ready crops glow gold so the player spots them at a glance.
  if (ripe) {
    ctx.fillStyle = 'rgba(255,214,64,0.5)';
    ctx.beginPath();
    ctx.arc(cx, baseY - 30, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  drawCrop(ctx, crop, bed.progress, cx, baseY);
  // Growth bar under the plant.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, r.x + 14, r.y + r.h - 8, r.w - 28, 5, 2);
  ctx.fill();
  ctx.fillStyle = ripe ? '#ffd640' : '#7ee081';
  roundRect(ctx, r.x + 14, r.y + r.h - 8, (r.w - 28) * bed.progress, 5, 2);
  ctx.fill();
  // Name tag on ripe crops: gold pill so it reads on dark soil.
  if (ripe) {
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd640';
    roundRect(ctx, cx - 30, r.y + 6, 60, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#3a2a00';
    ctx.fillText('READY', cx, r.y + 15);
  }
}

// A plant at one of four visible stages: sprout, young, grown, ripe.
function drawCrop(ctx, crop, progress, cx, baseY) {
  const stage = progress >= 1 ? 3 : progress >= 0.66 ? 2 : progress >= 0.33 ? 1 : 0;
  const stemH = [16, 30, 46, 58][stage];
  const leafC = stage === 3 ? crop.fruit : stage === 0 ? crop.sprout : crop.leaf;
  // Stem.
  ctx.strokeStyle = '#2f7d32';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - stemH);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = leafC;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 12, baseY - stemH * 0.55, 13, 7, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Top: sprout pair, then buds, then the fruit of the crop.
  if (stage === 0) {
    ctx.beginPath();
    ctx.ellipse(cx - 6, baseY - stemH - 4, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, baseY - stemH - 4, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.beginPath();
    ctx.arc(cx, baseY - stemH - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ripe fruit: three round fruits, one per crop colour.
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - stemH - 2 + (dx === 0 ? -8 : 0), 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(cx + dx - 2, baseY - stemH - 5 + (dx === 0 ? -8 : 0), 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = leafC;
    }
  }
}

// The watering can, drawn at the cursor when it is the tool in hand.
function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Can body.
  ctx.fillStyle = '#4aa3c7';
  roundRect(ctx, -16, -8, 34, 22, 6);
  ctx.fill();
  // Spout with drops.
  ctx.strokeStyle = '#4aa3c7';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, 2);
  ctx.lineTo(34, 12);
  ctx.stroke();
  ctx.fillStyle = '#7ec8e8';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(36 + i * 3, 18 + i * 7, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Handle.
  ctx.strokeStyle = '#357d9e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.quadraticCurveTo(-30, -2, -28, 10);
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
