// room-art.js — every pixel of the clockmaker's study, drawn with canvas
// paths and gradients. No images, no fonts, no network: the room is code.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function shadow(ctx, x, y, w, h, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function plaque(ctx, x, y, text) {
  ctx.save();
  ctx.font = '600 11px Georgia, serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(24,16,10,.82)';
  rr(ctx, x - w / 2, y - 10, w, 20, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(214,178,106,.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#e8d5a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawWallAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 54, 0, 520, [[0, '#4a3826'], [0.55, '#3d2d1e'], [1, '#33251a']]);
  ctx.fillRect(0, 54, 1280, 466);
  // damask wallpaper diamonds, faint
  ctx.save();
  ctx.strokeStyle = 'rgba(232,201,140,.07)'; ctx.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) {
    for (let y = 70; y < 430; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x + 28, y); ctx.lineTo(x + 56, y + 28);
      ctx.lineTo(x + 28, y + 56); ctx.lineTo(x, y + 28);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  // picture rail + wainscot
  ctx.fillStyle = '#2a1d12'; ctx.fillRect(0, 96, 1280, 7);
  ctx.fillStyle = grad(ctx, 0, 428, 0, 520, [[0, '#312214'], [1, '#241809']]);
  ctx.fillRect(0, 428, 1280, 92);
  ctx.fillStyle = '#1d1207'; ctx.fillRect(0, 424, 1280, 6);
  ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
  for (let x = 30; x < 1280; x += 128) ctx.strokeRect(x, 442, 104, 62);
  ctx.strokeStyle = 'rgba(232,201,140,.10)'; ctx.lineWidth = 1;
  for (let x = 30; x < 1280; x += 128) ctx.strokeRect(x + 3, 445, 98, 56);
  // floor with perspective planks
  ctx.fillStyle = grad(ctx, 0, 520, 0, 648, [[0, '#5a4028'], [1, '#3a2817']]);
  ctx.fillRect(0, 520, 1280, 128);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const topX = i * 106, botX = 640 + (i * 106 - 640) * 1.45;
    ctx.beginPath(); ctx.moveTo(topX, 520); ctx.lineTo(botX, 648); ctx.stroke();
  }
  for (const [y, a] of [[548, .25], [584, .3], [620, .35]]) {
    ctx.strokeStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,214,150,.06)'; ctx.fillRect(0, 520, 1280, 5);
}

function drawRug(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(430, 548); ctx.lineTo(905, 548); ctx.lineTo(985, 640); ctx.lineTo(355, 640);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, 548, 0, 640, [[0, '#6e2f2a'], [1, '#53211e']]);
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(232,201,140,.5)'; ctx.lineWidth = 3;
  ctx.strokeRect(445, 556, 450, 76);
  ctx.strokeStyle = 'rgba(232,201,140,.28)'; ctx.lineWidth = 1.5;
  for (let x = 480; x < 900; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 578); ctx.lineTo(x + 22, 594); ctx.lineTo(x, 610); ctx.lineTo(x - 22, 594);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 712, y = 118, w = 128, h = 226;
  shadow(ctx, x + w / 2, y + h + 12, 78, 10, .3);
  ctx.fillStyle = '#1c1208'; rr(ctx, x - 8, y - 8, w + 16, h + 16, 6); ctx.fill();
  const sky = grad(ctx, 0, y, 0, y + h, [[0, '#16283f'], [0.7, '#1d3550'], [1, '#27435f']]);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // moon + rooftops
  ctx.fillStyle = '#f2e6c4';
  ctx.beginPath(); ctx.arc(x + 92, y + 46, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(242,230,196,.18)';
  ctx.beginPath(); ctx.arc(x + 92, y + 46, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#101c2b';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 178); ctx.lineTo(x + 34, y + 152);
  ctx.lineTo(x + 62, y + 178); ctx.lineTo(x + 96, y + 158); ctx.lineTo(x + w, y + 182);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[18, 196], [48, 206], [104, 198]]) ctx.fillRect(x + wx, y + wy, 7, 9);
  // rain streaks, animated
  ctx.strokeStyle = 'rgba(190,215,240,.4)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 47) % w), ry = y + ((i * 61 + t * 0.14) % h);
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 11);
  }
  ctx.stroke();
  // frame bars + sill
  ctx.fillStyle = '#2c1d0f';
  ctx.fillRect(x + w / 2 - 3, y, 6, h); ctx.fillRect(x, y + h / 2 - 3, w, 6);
  ctx.fillRect(x - 14, y + h + 6, w + 28, 10);
  // moonlight spill
  ctx.save();
  ctx.fillStyle = 'rgba(170,200,235,.07)';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w + 130, 640); ctx.lineTo(x - 60, 640);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawClock(ctx, t, S) {
  const cx = 158, cy = 196, r = 66;
  shadow(ctx, cx, cy + r + 26, 60, 9, .3);
  // pendulum case
  ctx.fillStyle = grad(ctx, cx - 34, 0, cx + 34, 0, [[0, '#2e1f10'], [.5, '#4a3319'], [1, '#2e1f10']]);
  rr(ctx, cx - 34, cy + 30, 68, 128, 8); ctx.fill();
  ctx.fillStyle = 'rgba(20,26,34,.85)';
  rr(ctx, cx - 24, cy + 44, 48, 100, 6); ctx.fill();
  const swing = S.won ? Math.sin(t / 480) * 0.32 : 0.18; // stopped, frozen mid-swing
  ctx.save();
  ctx.translate(cx, cy + 48); ctx.rotate(swing);
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 74); ctx.stroke();
  ctx.fillStyle = grad(ctx, -14, 60, 14, 92, [[0, '#e8c87e'], [1, '#a87f3a']]);
  ctx.beginPath(); ctx.arc(0, 80, 14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // case + face
  ctx.fillStyle = grad(ctx, cx - r, cy - r, cx + r, cy + r, [[0, '#54391c'], [1, '#33220f']]);
  ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = grad(ctx, cx, cy - r, cx, cy + r, [[0, '#f4ead2'], [1, '#e2d2ae']]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a16'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px Georgia, serif';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15));
  });
  ctx.strokeStyle = 'rgba(58,42,22,.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.lineTo(cx + Math.cos(a) * (r - (i % 5 ? 7 : 10)), cy + Math.sin(a) * (r - (i % 5 ? 7 : 10)));
    ctx.stroke();
  }
  // hands stopped at 8:35 — the clue in plain sight (it lies by one hour)
  const hourA = ((8 + 35 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (35 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2b1d0e'; ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 34, cy + Math.sin(hourA) * 34); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 50, cy + Math.sin(minA) * 50); ctx.stroke();
  ctx.fillStyle = '#a87f3a';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'italic 11px Georgia, serif'; ctx.fillStyle = '#6b532f';
  ctx.fillText('tempus fugit', cx, cy + 26);
  plaque(ctx, cx - 48, cy + 196, 'stopped clock');
}

export const BOOK_COLORS = ['#8c3535', '#2e6f6a', '#c08a2d', '#5d4a8a'];
export const BOOK_NAMES = ['crimson', 'teal', 'amber', 'violet'];

function drawBookshelf(ctx, S) {
  const x = 522, y = 112, w = 164, h = 408;
  shadow(ctx, x + w / 2, y + h + 8, 92, 10, .35);
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#2c1d0f'], [.5, '#402c16'], [1, '#2c1d0f']]);
  rr(ctx, x, y, w, h, 5); ctx.fill();
  ctx.fillStyle = '#1e130a'; ctx.fillRect(x + 10, y + 12, w - 20, h - 24);
  const shelfRows = [y + 108, y + 212, y + 316, y + h - 14];
  const palette = ['#6e3b2e', '#37503f', '#54426e', '#7a5a26', '#4a3a55', '#2e4a5e', '#6e2f2a', '#3f5a34'];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  shelfRows.forEach((shelfY, row) => {
    let bx = x + 16;
    while (bx < x + w - 34) {
      const bw = 13 + rnd() * 9, bh = 62 + rnd() * 30;
      if (row === 1 && bx > x + 52 && bx < x + 118) { bx += 15; continue; } // gap for the four
      ctx.fillStyle = palette[Math.floor(rnd() * palette.length)];
      ctx.fillRect(bx, shelfY - bh, bw, bh);
      ctx.fillStyle = 'rgba(232,201,140,.55)';
      ctx.fillRect(bx + 2, shelfY - bh + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, shelfY - 12, bw - 4, 2);
      bx += bw + 2.5;
    }
    ctx.fillStyle = '#402c16'; ctx.fillRect(x + 8, shelfY, w - 16, 8);
  });
  // the four pull-books on the second shelf, standing proud
  if (!S.nicheOpen) {
    BOOK_COLORS.forEach((c, i) => {
      const bx = x + 56 + i * 17, pulled = S.bookSeq.includes(i);
      const by = shelfRows[1] - 88 + (pulled ? 10 : 0);
      ctx.fillStyle = c; ctx.fillRect(bx, by, 15, 88);
      ctx.fillStyle = 'rgba(255,235,190,.75)';
      ctx.fillRect(bx + 2, by + 8, 11, 3); ctx.fillRect(bx + 2, by + 72, 11, 3);
      ctx.save();
      ctx.translate(bx + 7.5, by + 44); ctx.rotate(-Math.PI / 2);
      ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f0dfb2';
      ctx.fillText(BOOK_NAMES[i].toUpperCase(), 0, 3);
      ctx.restore();
    });
  } else {
    // hidden niche, battery pack taken or waiting
    ctx.fillStyle = '#0d0906'; ctx.fillRect(x + 50, shelfRows[1] - 92, 76, 92);
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 50, shelfRows[1] - 92, 76, 92);
    ctx.strokeStyle = 'rgba(201,164,92,.3)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 57, shelfRows[1] - 85, 62, 78);
    ctx.fillStyle = '#1e130a'; ctx.fillRect(x + 50, shelfRows[1] - 12, 76, 5);
    if (!S.items.includes('battery')) drawItemIcon(ctx, 'battery', x + 88, shelfRows[1] - 46, 44);
    plaque(ctx, x + w / 2, shelfRows[1] - 104, 'hidden niche');
  }
  // globe on top shelf corner
  ctx.fillStyle = '#2e5e6e';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 62, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fae6a';
  ctx.beginPath(); ctx.ellipse(x + w - 42, y + 54, 10, 7, .6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + w - 24, y + 72, 8, 6, -.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w - 34, y + 62, 27, .4, Math.PI * 1.25); ctx.stroke();
}

function drawPaintingAndSafe(ctx, S) {
  const x = 292, y = 116, w = 204, h = 196;
  if (S.paintingOff) {
    // wall safe revealed
    const sx = x + 22, sy = y + 18, sw = w - 44, sh = h - 36;
    ctx.fillStyle = '#17130f'; rr(ctx, sx - 8, sy - 8, sw + 16, sh + 16, 8); ctx.fill();
    ctx.fillStyle = grad(ctx, sx, sy, sx + sw, sy + sh, [[0, '#3c4148'], [1, '#23262c']]);
    rr(ctx, sx, sy, sw, sh, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(200,210,225,.25)'; ctx.lineWidth = 2; ctx.stroke();
    if (S.safeOpen) {
      ctx.fillStyle = '#0b0d10'; rr(ctx, sx + 14, sy + 14, sw - 28, sh - 28, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(200,210,225,.16)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + 24, sy + 24, sw - 48, sh - 48);
      ctx.fillStyle = '#23262c'; ctx.fillRect(sx + 14, sy + sh - 34, sw - 28, 6);
      drawGear(ctx, sx + 40, sy + 44, 13, 0.4);
      drawGear(ctx, sx + sw - 38, sy + 40, 10, -0.7);
      ctx.fillStyle = 'rgba(232,201,140,.5)';
      ctx.font = 'italic 11px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('spare gears', sx + sw / 2, sy + 40);
      if (!S.items.includes('brassKey')) drawItemIcon(ctx, 'brassKey', sx + 52, sy + sh / 2, 52);
      if (!S.items.includes('oil')) drawItemIcon(ctx, 'oil', sx + sw - 48, sy + sh / 2 + 6, 46);
      // swung door edge
      ctx.fillStyle = '#2c3038';
      ctx.beginPath();
      ctx.moveTo(sx + sw, sy); ctx.lineTo(sx + sw + 34, sy + 22);
      ctx.lineTo(sx + sw + 34, sy + sh - 22); ctx.lineTo(sx + sw, sy + sh);
      ctx.closePath(); ctx.fill();
      plaque(ctx, sx + sw / 2, sy + sh + 26, 'wall safe — open');
    } else {
      // dial wheel
      const cx = sx + sw / 2, cy = sy + sh / 2 - 8;
      ctx.fillStyle = grad(ctx, cx - 42, cy - 42, cx + 42, cy + 42, [[0, '#565d68'], [1, '#2e333b']]);
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e8d5a8'; ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let n = 0; n < 10; n++) {
        const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(String(n), cx + Math.cos(a) * 31, cy + Math.sin(a) * 31);
      }
      ctx.fillStyle = '#1c1f24';
      ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a45c';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 13); ctx.stroke();
      // handle
      ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx + sw - 30, cy + 34); ctx.lineTo(sx + sw - 30, cy + 62); ctx.stroke();
      plaque(ctx, sx + sw / 2, sy + sh + 26, 'wall safe — dial lock');
    }
    // painting leaning on the floor below
    ctx.save();
    ctx.translate(x + 6, 452); ctx.rotate(-0.06);
    ctx.fillStyle = '#6b4c1e'; ctx.fillRect(0, 0, 120, 66);
    ctx.fillStyle = '#22384a'; ctx.fillRect(7, 7, 106, 52);
    ctx.fillStyle = '#e8d5a8';
    ctx.beginPath(); ctx.arc(88, 24, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  // framed painting: a tower clock at 9:35 over four coloured roofs (the clue)
  shadow(ctx, x + w / 2, y + h + 14, 104, 10, .3);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(0.022); // hung crooked
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = grad(ctx, 0, 0, w, h, [[0, '#8a6528'], [.5, '#6b4c1e'], [1, '#543a14']]);
  rr(ctx, 0, 0, w, h, 4); ctx.fill();
  ctx.strokeStyle = '#e8c87e'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, w - 18, h - 18);
  const px = 16, py = 16, pw = w - 32, ph = h - 32;
  ctx.fillStyle = grad(ctx, 0, py, 0, py + ph, [[0, '#2c4a63'], [.65, '#486a7d'], [1, '#7d8f7a']]);
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = '#f2e6c4';
  ctx.beginPath(); ctx.arc(px + pw - 34, py + 34, 15, 0, Math.PI * 2); ctx.fill();
  // clock tower, its face at 9:35
  const tx = px + pw / 2 - 26;
  ctx.fillStyle = '#3d3226'; ctx.fillRect(tx, py + 58, 52, ph - 58);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.moveTo(tx - 8, py + 60); ctx.lineTo(tx + 26, py + 18); ctx.lineTo(tx + 60, py + 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.arc(tx + 26, py + 86, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4c1e'; ctx.lineWidth = 2; ctx.stroke();
  const hA = ((9 + 35 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const mA = (35 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2b1d0e'; ctx.lineCap = 'round'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(tx + 26, py + 86);
  ctx.lineTo(tx + 26 + Math.cos(hA) * 11, py + 86 + Math.sin(hA) * 11); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(tx + 26, py + 86);
  ctx.lineTo(tx + 26 + Math.cos(mA) * 16, py + 86 + Math.sin(mA) * 16); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(tx + 19, py + 128, 14, 20);
  // four roofs in clue order: crimson, teal, amber, violet
  BOOK_COLORS.forEach((c, i) => {
    const rx = px + 8 + i * 42;
    ctx.fillStyle = '#4a3b2a'; ctx.fillRect(rx, py + ph - 34, 36, 34);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(rx - 4, py + ph - 32); ctx.lineTo(rx + 18, py + ph - 56); ctx.lineTo(rx + 40, py + ph - 32);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(rx + 13, py + ph - 22, 9, 11);
  });
  // corner screws
  ctx.fillStyle = '#d8c690';
  for (const [sx, sy] of [[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b532f'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(sx - 2.4, sy); ctx.lineTo(sx + 2.4, sy); ctx.stroke();
  }
  ctx.restore();
  plaque(ctx, x + w / 2, y + h + 24, 'crooked painting');
}

function drawDesk(ctx, S, t) {
  const x = 58, y = 428;
  shadow(ctx, x + 150, 556, 168, 13, .4);
  // chair
  ctx.fillStyle = '#2e1f10';
  rr(ctx, x + 196, y - 66, 16, 104, 6); ctx.fill();
  rr(ctx, x + 196, y - 66, 62, 14, 6); ctx.fill();
  ctx.fillStyle = '#5e2f2a'; rr(ctx, x + 190, y + 34, 78, 16, 6); ctx.fill();
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(x + 198, y + 50, 9, 62); ctx.fillRect(x + 252, y + 50, 9, 62);
  // desk body
  ctx.fillStyle = grad(ctx, x, y, x, y + 118, [[0, '#4c3519'], [1, '#33220f']]);
  rr(ctx, x, y, 300, 22, 4); ctx.fill();
  ctx.fillRect(x + 8, y + 22, 20, 96); ctx.fillRect(x + 272, y + 22, 20, 96);
  // drawer unit
  ctx.fillStyle = '#3d2a14'; ctx.fillRect(x + 36, y + 22, 150, 92);
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2;
  ctx.strokeRect(x + 44, y + 30, 134, 34);
  // the locked drawer (lower)
  if (S.drawerOpen) {
    ctx.fillStyle = '#120b05'; ctx.fillRect(x + 44, y + 70, 134, 36);
    ctx.fillStyle = '#54401f';
    ctx.beginPath();
    ctx.moveTo(x + 44, y + 106); ctx.lineTo(x + 178, y + 106);
    ctx.lineTo(x + 196, y + 128); ctx.lineTo(x + 62, y + 128);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b532f'; ctx.fillRect(x + 62, y + 118, 134, 12);
    if (!S.items.includes('screwdriver')) drawItemIcon(ctx, 'screwdriver', x + 96, y + 116, 40);
    if (!S.readNote) drawItemIcon(ctx, 'note', x + 152, y + 114, 34);
  } else {
    ctx.strokeRect(x + 44, y + 70, 134, 36);
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(x + 111, y + 88, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1d0e'; ctx.fillRect(x + 109.5, y + 86, 3, 7);
  }
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(x + 111, y + 47, 5, 0, Math.PI * 2); ctx.fill();
  // desktop: papers, ink, gears, lamp
  ctx.save();
  ctx.translate(x + 128, y - 4); ctx.rotate(-0.05);
  ctx.fillStyle = '#e9dcbc'; ctx.fillRect(-52, -8, 104, 14);
  ctx.strokeStyle = 'rgba(90,70,40,.6)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-44, -3 + i * 4); ctx.lineTo(38 - i * 14, -3 + i * 4); ctx.stroke();
  }
  ctx.restore();
  drawGear(ctx, x + 224, y - 8, 15, t / 900);
  drawGear(ctx, x + 250, y - 5, 10, -t / 700);
  ctx.fillStyle = '#1d2733'; rr(ctx, x + 196, y - 18, 16, 16, 3); ctx.fill();
  // lamp with warm glow
  const flicker = 0.92 + Math.sin(t / 130) * 0.04 + Math.sin(t / 47) * 0.03;
  const glow = ctx.createRadialGradient(x + 42, y - 62, 6, x + 42, y - 62, 190);
  glow.addColorStop(0, `rgba(255,196,110,${0.34 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - 160, y - 260, 420, 330);
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30, y); ctx.lineTo(x + 30, y - 52); ctx.lineTo(x + 52, y - 66); ctx.stroke();
  ctx.fillStyle = '#274d3d';
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 52); ctx.lineTo(x + 84, y - 52); ctx.lineTo(x + 70, y - 84); ctx.lineTo(x + 40, y - 84);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,220,150,${flicker})`;
  ctx.beginPath(); ctx.ellipse(x + 55, y - 52, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  plaque(ctx, x + 111, y + 140, S.drawerOpen ? 'open drawer' : 'locked drawer');
}

export function drawGear(ctx, cx, cy, r, rot) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = '#b08a44';
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
    ctx.fillRect(-r * 0.22, -r * 1.18, r * 0.44, r * 0.42);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, S) {
  const x = 1152, base = 540;
  shadow(ctx, x, base + 6, 58, 10, .4);
  // leaves
  ctx.save();
  ctx.strokeStyle = '#2f5a34'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const leaves = [[-52, -150], [-30, -196], [0, -222], [34, -198], [56, -148], [-66, -96], [68, -98]];
  for (const [dx, dy] of leaves) {
    ctx.beginPath();
    ctx.moveTo(x, base - 66);
    ctx.quadraticCurveTo(x + dx * 0.4, base - 66 + dy * 0.6, x + dx, base - 66 + dy);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + dx, base - 66 + dy); ctx.rotate(dx / 60);
    ctx.fillStyle = grad(ctx, 0, -34, 0, 10, [[0, '#4d8a4a'], [1, '#2f5a34']]);
    ctx.beginPath();
    ctx.moveTo(0, 8); ctx.quadraticCurveTo(-15, -16, 0, -40);
    ctx.quadraticCurveTo(15, -16, 0, 8);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // pot
  ctx.fillStyle = grad(ctx, x - 44, 0, x + 44, 0, [[0, '#7a4630'], [.5, '#96603f'], [1, '#6b3a26']]);
  ctx.beginPath();
  ctx.moveTo(x - 46, base - 78); ctx.lineTo(x + 46, base - 78);
  ctx.lineTo(x + 34, base); ctx.lineTo(x - 34, base);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5e3421'; rr(ctx, x - 50, base - 92, 100, 18, 5); ctx.fill();
  ctx.fillStyle = '#2e2013';
  ctx.beginPath(); ctx.ellipse(x, base - 88, 42, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (!S.items.includes('tinyKey')) {
    // a glint in the soil
    drawItemIcon(ctx, 'tinyKey', x + 20, base - 92, 26);
  }
  plaque(ctx, x, base + 30, 'fern');
}

function drawDoor(ctx, S, t) {
  const x = 884, y = 108, w = 188, h = 412;
  shadow(ctx, x + w / 2, y + h + 8, 108, 11, .4);
  ctx.fillStyle = '#1d1207'; rr(ctx, x - 14, y - 14, w + 28, h + 14, 8); ctx.fill();
  if (S.won) {
    // open doorway: dawn light and freedom
    const dawn = grad(ctx, 0, y, 0, y + h, [[0, '#f7d9a0'], [.55, '#f2b978'], [1, '#d98a4e']]);
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(120,70,40,.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 300); ctx.lineTo(x + 70, y + 262);
    ctx.lineTo(x + 130, y + 300); ctx.lineTo(x + w, y + 278); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // swung-open door leaf
    ctx.save();
    ctx.translate(x + w, y); ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = grad(ctx, 0, 0, w, 0, [[0, '#4c3519'], [1, '#2e1f10']]);
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 3;
    ctx.strokeRect(24, 30, w - 48, 150); ctx.strokeRect(24, 210, w - 48, 160);
    ctx.restore();
    plaque(ctx, x + w / 2, y - 30, 'the way out');
    return;
  }
  // closed door leaf
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#54391c'], [.5, '#654626'], [1, '#472f16']]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 5) * i, y); ctx.lineTo(x + (w / 5) * i, y + h); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 22, y + 28, w - 44, 138);
  ctx.strokeRect(x + 22, y + 196, w - 44, 120);
  ctx.strokeStyle = 'rgba(232,201,140,.16)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 27, y + 33, w - 54, 128);
  ctx.strokeRect(x + 27, y + 201, w - 54, 110);
  // iron bands
  ctx.fillStyle = '#23262c';
  ctx.fillRect(x, y + 178, w, 14); ctx.fillRect(x, y + 330, w, 14);
  ctx.fillStyle = '#454b55';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(x + 18 + i * 31, y + 185, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 18 + i * 31, y + 337, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  plaque(ctx, x + w / 2, y - 30, 'door — three locks');

  // LOCK 1: brass padlock on a hasp (left)
  const px = x + 34, py = y + 250;
  ctx.fillStyle = '#2c3038'; rr(ctx, px - 16, py - 44, 32, 40, 4); ctx.fill();
  if (!S.locks.pad) {
    ctx.strokeStyle = '#9aa2ae'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(px, py - 8, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = grad(ctx, px - 24, py, px + 24, py + 44, [[0, '#e8c87e'], [1, '#a87f3a']]);
    rr(ctx, px - 24, py - 8, 48, 46, 8); ctx.fill();
    ctx.strokeStyle = '#6b532f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#2b1d0e';
    ctx.beginPath(); ctx.arc(px, py + 12, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(px - 2.5, py + 12, 5, 12);
  } else {
    ctx.save(); ctx.translate(px + 6, py + 26); ctx.rotate(0.5);
    ctx.strokeStyle = '#9aa2ae'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -6, 15, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
    ctx.fillStyle = '#c9a45c'; rr(ctx, -21, -2, 42, 38, 7); ctx.fill();
    ctx.restore();
    tick(ctx, px + 30, py - 34);
  }
  plaque(ctx, px, py + 62, S.locks.pad ? 'padlock open' : '1 · padlock');

  // LOCK 2: keypad (right)
  const kx = x + w - 52, ky = y + 212;
  ctx.fillStyle = '#1c1f24'; rr(ctx, kx - 30, ky - 8, 60, 96, 7); ctx.fill();
  ctx.strokeStyle = S.keypadPowered ? '#57d98a' : '#454b55'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = S.keypadPowered ? '#12351f' : '#0d0f12';
  rr(ctx, kx - 22, ky, 44, 20, 3); ctx.fill();
  ctx.fillStyle = S.locks.keypad ? '#57d98a' : (S.keypadPowered ? '#a8f0c0' : '#3c434d');
  ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(S.locks.keypad ? 'OPEN' : (S.keypadPowered ? '····' : '----'), kx, ky + 11);
  ctx.fillStyle = '#31363f';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    rr(ctx, kx - 22 + c * 16, ky + 28 + r * 15, 12, 11, 2); ctx.fill();
  }
  if (S.keypadPowered && !S.locks.keypad && Math.floor(t / 600) % 2 === 0) {
    ctx.fillStyle = '#57d98a';
    ctx.beginPath(); ctx.arc(kx + 22, ky + 2, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (S.locks.keypad) tick(ctx, kx + 38, ky - 14);
  plaque(ctx, kx, ky + 112, S.locks.keypad ? 'keypad open' : '2 · keypad');

  // LOCK 3: rusty chain bolt across the bottom band
  const by = y + 356;
  ctx.fillStyle = '#2c3038';
  rr(ctx, x + 14, by - 13, 44, 26, 4); ctx.fill();
  rr(ctx, x + w - 58, by - 13, 44, 26, 4); ctx.fill();
  const slide = S.locks.bolt ? -58 : 0;
  ctx.fillStyle = grad(ctx, 0, by - 8, 0, by + 8, [[0, '#8a929e'], [.5, '#565d68'], [1, '#33383f']]);
  rr(ctx, x + 20 + slide, by - 8, w - 40, 16, 7); ctx.fill();
  if (!S.locks.bolt) {
    ctx.fillStyle = 'rgba(160,90,50,.8)';
    for (const [rx, ry, r2] of [[52, -3, 6], [96, 4, 8], [140, -4, 5], [70, 5, 4]]) {
      ctx.beginPath(); ctx.ellipse(x + rx, by + ry, r2, r2 * 0.55, .4, 0, Math.PI * 2); ctx.fill();
    }
  } else tick(ctx, x + w - 16, by - 26);
  // handle
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(x + w - 30, y + 168, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1d0e';
  ctx.beginPath(); ctx.arc(x + w - 30, y + 168, 4.5, 0, Math.PI * 2); ctx.fill();
  plaque(ctx, x + w / 2, by + 34, S.locks.bolt ? 'bolt drawn' : '3 · rusty bolt');
}

function tick(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#2e7d4f';
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#eafff0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x - 1.5, y + 4); ctx.lineTo(x + 5.5, y - 4.5); ctx.stroke();
  ctx.restore();
}

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  const u = s / 48;
  ctx.scale(u, u);
  ctx.lineCap = 'round';
  if (id === 'tinyKey' || id === 'brassKey') {
    ctx.strokeStyle = id === 'brassKey' ? '#e8c87e' : '#c8ccd4';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-11, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(19, 0); ctx.stroke();
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(19, 10); ctx.stroke();
  } else if (id === 'screwdriver') {
    ctx.save(); ctx.rotate(-0.7);
    ctx.fillStyle = '#8c3535'; rr(ctx, -20, -6, 20, 12, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(ctx, -18, -5, 16, 4, 2); ctx.fill();
    ctx.strokeStyle = '#c8ccd4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 0); ctx.stroke();
    ctx.strokeStyle = '#8a929e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.restore();
  } else if (id === 'battery') {
    ctx.fillStyle = '#274d3d'; rr(ctx, -13, -19, 26, 38, 4); ctx.fill();
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-6, -24, 12, 6);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(3, -13); ctx.lineTo(-6, 2); ctx.lineTo(0, 2); ctx.lineTo(-3, 13);
    ctx.lineTo(7, -3); ctx.lineTo(1, -3); ctx.closePath(); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.moveTo(-13, 20); ctx.lineTo(-13, -4); ctx.quadraticCurveTo(-13, -14, -4, -16);
    ctx.lineTo(10, -16); ctx.quadraticCurveTo(14, -14, 14, -4); ctx.lineTo(14, 20);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(8, -16); ctx.lineTo(18, -26); ctx.stroke();
    ctx.fillStyle = '#e9dcbc'; rr(ctx, -10, -2, 21, 14, 2); ctx.fill();
    ctx.fillStyle = '#6b532f'; ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center'; ctx.fillText('OIL', 0, 9);
  } else if (id === 'note') {
    ctx.save(); ctx.rotate(-0.12);
    ctx.fillStyle = '#e9dcbc'; rr(ctx, -16, -20, 32, 40, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,.7)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(-11, -11 + i * 7); ctx.lineTo(11 - (i % 3) * 5, -11 + i * 7); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawRoom(ctx, S, t) {
  drawWallAndFloor(ctx);
  drawRug(ctx);
  drawWindow(ctx, t);
  drawClock(ctx, t, S);
  drawPaintingAndSafe(ctx, S);
  drawBookshelf(ctx, S);
  drawDesk(ctx, S, t);
  drawDoor(ctx, S, t);
  drawPlant(ctx, S);
  // chandelier glow from above
  const glow = ctx.createRadialGradient(640, 40, 30, 640, 40, 720);
  glow.addColorStop(0, 'rgba(255,210,140,.16)');
  glow.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 54, 1280, 594);
  // vignette
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 54, 1280, 594);
}
