// Reusable 2D screen-space CV / TouchDesigner telemetry overlay primitives.
import { clamp, rng } from './core.js';
import { PALETTE, TYPE } from './tokens.js';

export function crosshairAxes(g, cx = 960, cy = 539, { topLabel = '516', color = 'rgba(26, 136, 202, 0.78)', w = 1920, h = 1080 } = {}) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(0, cy); g.lineTo(w, cy);
  g.moveTo(cx, 0); g.lineTo(cx, h);
  g.stroke();

  g.strokeStyle = 'rgba(40, 145, 185, 0.30)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, 22); g.lineTo(w, 22); g.stroke();
  if (topLabel) {
    g.font = `400 11px ${TYPE.mono}`;
    g.fillStyle = 'rgba(100, 188, 198, 0.72)';
    g.fillText(topLabel, cx - 26, 17);
  }
  g.restore();
}

export function floatSquare(g, x, y, size = 56) {
  g.save();
  const gr = g.createLinearGradient(x, y, x + size, y + size);
  gr.addColorStop(0, '#c6c9cc');
  gr.addColorStop(1, '#787b7e');
  g.fillStyle = gr;
  g.fillRect(x, y, size, size);
  g.restore();
}

export function coordCloud(g, cx, cy, rx, ry, { count = 160, seed = 7711, dx = 0, dy = 0, boxLabel = null } = {}) {
  const rand = rng(seed);
  g.save();
  if (boxLabel) {
    g.strokeStyle = 'rgba(225, 230, 236, 0.65)';
    g.lineWidth = 1.5;
    g.strokeRect(cx - rx - 14 + dx, cy - ry - 12 + dy, Math.min(200, rx * 1.2), Math.min(150, ry * 0.8));
    g.font = `400 19px ${TYPE.text}`;
    g.fillStyle = '#e8ecee';
    g.fillText(boxLabel, cx - rx + 8 + dx, cy - ry - 20 + dy);
  }
  g.font = `400 19px ${TYPE.text}`;
  for (let i = 0; i < count; i++) {
    const u = Math.sqrt(rand());
    const ang = rand() * Math.PI * 2;
    const px = cx + dx + Math.cos(ang) * u * rx;
    const py = cy + dy + Math.sin(ang) * u * ry;
    g.fillStyle = rand() > 0.18 ? '#f4f6f8' : '#c6ccd2';
    g.fillText(`x: ${Math.round(px)} y: ${Math.round(py)}`, px - 48, py);
  }
  g.restore();
}

export function redXBox(g, x, y, w, h, label = null, { alpha = 0.46, drawX = true, tint = '142, 14, 34' } = {}) {
  g.save();
  g.fillStyle = `rgba(${tint}, ${alpha})`;
  g.fillRect(x, y, w, h);
  if (drawX && (w >= 28 || h >= 28)) {
    g.strokeStyle = '#f0ded6';
    g.lineWidth = clamp(Math.min(w, h) * 0.042, 1.8, 4.2);
    g.beginPath();
    g.moveTo(x, y); g.lineTo(x + w, y + h);
    g.moveTo(x + w, y); g.lineTo(x, y + h);
    g.stroke();
  }
  if (label) {
    const fs = clamp(Math.round(Math.min(20, Math.max(13, Math.min(w, h) * 0.22 + 11))), 13, 20);
    g.font = `400 ${fs}px ${TYPE.text}`;
    const tw = g.measureText(label).width;
    const cx = x + w / 2, cy = y + h / 2;
    g.fillStyle = 'rgba(6, 7, 6, 0.88)';
    g.fillRect(cx - tw / 2 - 4, cy - fs * 0.58, tw + 8, fs * 1.16);
    g.fillStyle = '#e8e8ea';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, cx, cy + 1);
  }
  g.restore();
}

export function crosshairNode(g, x, y, { filledRed = false, size = 28, color = '#bfa16c' } = {}) {
  const hs = size / 2, arm = size * 1.45;
  g.save();
  if (filledRed) { g.fillStyle = '#9c0818'; g.fillRect(x - hs, y - hs, size, size); }
  g.strokeStyle = color;
  g.lineWidth = 1.8;
  g.strokeRect(x - hs, y - hs, size, size);
  g.beginPath();
  g.moveTo(x - arm, y); g.lineTo(x + arm, y);
  g.moveTo(x, y - arm); g.lineTo(x, y + arm);
  g.stroke();
  g.restore();
}

export function circuitTrace(g, pts, arrows = [], { stroke = '#9c1622', arrowColor = '#bfa16c', reveal = 1.0 } = {}) {
  if (pts.length < 2 || reveal <= 0) return;
  g.save();
  // Measure total polyline length for smooth progressive reveal
  let total = 0;
  const lens = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(d); total += d;
  }
  let rem = total * clamp(reveal, 0, 1);
  g.strokeStyle = stroke;
  g.lineWidth = 2.0;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) {
    const d = lens[i - 1];
    if (rem >= d) { g.lineTo(pts[i][0], pts[i][1]); rem -= d; }
    else {
      const f = rem / Math.max(d, 1e-4);
      g.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f);
      rem = 0;
    }
  }
  g.stroke();

  if (reveal > 0.6) {
    g.fillStyle = arrowColor;
    for (const [ax, ay, dir] of arrows) {
      g.save();
      g.translate(ax, ay);
      const rot = dir === 'down' ? Math.PI / 2 : dir === 'left' ? Math.PI : dir === 'up' ? -Math.PI / 2 : 0;
      g.rotate(rot);
      g.beginPath(); g.moveTo(7, 0); g.lineTo(-6, -5); g.lineTo(-6, 5); g.closePath(); g.fill();
      g.restore();
    }
  }
  g.restore();
}

export function reticleLens(g, cx, cy, r, {
  corePos = [960, 540],
  bright = 0.9,
  withArcs = true,
  rgb = [156, 12, 58],
  srcCanvas = null,
  zoom = 1.38,
} = {}) {
  g.save();
  const [R, G, B] = rgb;

  // 1. Real optical magnification & spectroscopic tint when srcCanvas is provided!
  g.save();
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();

  if (srcCanvas) {
    // Magnified real specimen texture inside the lens (true magnifying glass optics!)
    const sw = (r * 2) / zoom, sh = (r * 2) / zoom;
    const sx = cx - sw / 2, sy = cy - sh / 2;
    g.filter = 'contrast(1.24) brightness(1.12)';
    g.drawImage(srcCanvas, sx, sy, sw, sh, cx - r, cy - r, r * 2, r * 2);
    // Subtle optical chromatic dispersion offset (red shifted +3px outward)
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = 0.24;
    g.filter = 'contrast(1.35) saturate(1.4)';
    g.drawImage(srcCanvas, sx - 2.5, sy - 1.5, sw, sh, cx - r, cy - r, r * 2, r * 2);
    g.filter = 'none';
    g.globalAlpha = 1.0;

    // Translucent spectroscopic ruby filter glaze (keeps magnified filaments razor-sharp underneath!)
    g.globalCompositeOperation = 'multiply';
    const mz = g.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    mz.addColorStop(0, `rgba(${Math.min(255, Math.round(R * 1.35))}, 58, ${Math.min(255, Math.round(B * 1.45))}, 0.72)`);
    mz.addColorStop(0.72, `rgba(${Math.round(R * 0.92)}, 18, ${Math.round(B * 0.95)}, 0.80)`);
    mz.addColorStop(1, 'rgba(38, 4, 18, 0.90)');
    g.fillStyle = mz;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Delicate luminous crimson-rose glass veil + curved specular highlight
    g.globalCompositeOperation = 'screen';
    const sv = g.createRadialGradient(cx - r * 0.28, cy - r * 0.28, r * 0.04, cx, cy, r);
    sv.addColorStop(0, `rgba(255, 196, 212, ${0.22 * bright})`);
    sv.addColorStop(0.45, `rgba(${Math.round(R * bright)}, 16, ${Math.round(B * bright)}, 0.28)`);
    sv.addColorStop(0.88, `rgba(${Math.round(R * 0.65)}, 8, ${Math.round(B * 0.75)}, 0.12)`);
    sv.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = sv;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  } else {
    // Fallback translucent optical glass when no srcCanvas is passed
    const gr = g.createRadialGradient(cx + r * 0.22, cy - r * 0.14, r * 0.08, cx, cy, r);
    gr.addColorStop(0, `rgba(${Math.round(R * bright)}, ${G}, ${Math.round(B * bright)}, 0.56)`);
    gr.addColorStop(0.62, `rgba(${Math.round(R * 0.65 * bright)}, ${G}, ${Math.round(B * 0.65 * bright)}, 0.64)`);
    gr.addColorStop(1, 'rgba(20, 2, 10, 0.76)');
    g.fillStyle = gr;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Subtle core bloom scatter across glass
  const dist = Math.hypot(corePos[0] - cx, corePos[1] - cy);
  if (dist < r + 200) {
    const lg = g.createRadialGradient(corePos[0], corePos[1], 18, corePos[0], corePos[1], 210);
    lg.addColorStop(0, `rgba(${Math.min(255, Math.round(R * 1.4))}, 24, ${Math.min(255, Math.round(B * 1.4))}, 0.26)`);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = lg;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Crisp inner optical calibration hairlines & center reticle cross inside larger lenses
  if (r >= 64) {
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(218, 236, 248, 0.34)';
    g.lineWidth = 1.0;
    g.beginPath(); g.arc(cx, cy, r * 0.86, 0, Math.PI * 2); g.stroke();
    // 12 micro degree ticks along inner ring
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const t0 = r * (k % 3 === 0 ? 0.79 : 0.83), t1 = r * 0.86;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * t0, cy + Math.sin(a) * t0);
      g.lineTo(cx + Math.cos(a) * t1, cy + Math.sin(a) * t1);
      g.stroke();
    }
    // Delicate center hair cross
    g.strokeStyle = 'rgba(235, 244, 252, 0.45)';
    g.beginPath();
    g.moveTo(cx - 10, cy); g.lineTo(cx - 3, cy);
    g.moveTo(cx + 3, cy); g.lineTo(cx + 10, cy);
    g.moveTo(cx, cy - 10); g.lineTo(cx, cy - 3);
    g.moveTo(cx, cy + 3); g.lineTo(cx, cy + 10);
    g.stroke();
  }
  g.restore();

  // Crisp glass rim bevel
  g.strokeStyle = 'rgba(220, 175, 192, 0.38)';
  g.lineWidth = 1.2;
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();

  if (withArcs && r >= 12) {
    g.strokeStyle = 'rgba(206, 230, 244, 0.90)';
    g.lineWidth = r > 60 ? 2.2 : 1.6;
    const starts = [-Math.PI * 0.88, -Math.PI * 0.38, Math.PI * 0.12, Math.PI * 0.62];
    for (const s of starts) {
      g.beginPath(); g.arc(cx, cy, r, s, s + 0.29 * Math.PI); g.stroke();
    }
  }
  g.restore();
}

export function iceDot(g, x, y, r = 6.5) {
  g.save();
  g.fillStyle = '#d4ecff';
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function nodeGraph(g, pts, { seed = 5100, showCoords = true, stroke = 'rgba(232, 236, 240, 0.76)' } = {}) {
  if (pts.length < 2) return;
  const rand = rng(seed);
  g.save();
  g.strokeStyle = stroke;
  g.fillStyle = 'rgba(236, 240, 244, 0.90)';
  g.lineWidth = 1.6;

  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1 + Math.floor(rand() * 3)) % pts.length];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist > 70 && dist < 540) {
      const bend = (i % 2 === 0 ? 1 : -1) * (0.18 + rand() * 0.24);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const qx = mx - dy * bend, qy = my + dx * bend;
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(qx, qy, b[0], b[1]); g.stroke();
      const ax = 0.25 * a[0] + 0.5 * qx + 0.25 * b[0];
      const ay = 0.25 * a[1] + 0.5 * qy + 0.25 * b[1];
      g.save(); g.translate(ax, ay); g.rotate(Math.atan2(dy, dx));
      g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -4.5); g.lineTo(-5, 4.5); g.closePath(); g.fill();
      g.restore();
    }
  }
  if (showCoords) {
    g.font = `400 16px ${TYPE.text}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const [px, py] of pts) {
      g.strokeStyle = 'rgba(220, 226, 232, 0.45)';
      g.lineWidth = 1.2;
      g.strokeRect(px - 7, py - 7, 14, 14);
      g.fillStyle = 'rgba(236, 240, 244, 0.88)';
      g.fillText(`x: ${Math.round(px)} y: ${Math.round(py)}`, px, py - 14);
    }
  }
  g.restore();
}

export function blobTrack(g, pts, { viewportBox = [390, 286, 1140, 490], bottomBracket = true } = {}) {
  g.save();
  if (viewportBox) {
    g.fillStyle = 'rgba(6, 7, 6, 0.46)';
    g.fillRect(viewportBox[0], viewportBox[1], viewportBox[2], viewportBox[3]);
  }
  for (const [px, py, rw = 48, rh = 54] of pts) {
    g.fillStyle = 'rgba(6, 7, 6, 0.56)';
    g.fillRect(px - rw / 2, py - rh / 2, rw, rh);
  }
  g.strokeStyle = 'rgba(28, 30, 34, 0.84)';
  g.lineWidth = 1.9;
  for (let i = 0; i < Math.min(18, pts.length - 1); i += 2) {
    const a = pts[i], b = pts[i + 1];
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  }
  if (bottomBracket) {
    g.beginPath();
    g.moveTo(760, 880); g.lineTo(760, 990); g.lineTo(1160, 990); g.lineTo(1160, 880);
    g.stroke();
    g.beginPath(); g.moveTo(1008, 990); g.lineTo(992, 981); g.lineTo(992, 999); g.closePath(); g.stroke();
  }
  g.strokeStyle = '#e8eaee';
  g.lineWidth = 2.6;
  for (const [px, py] of pts) {
    const s = 13;
    g.beginPath(); g.moveTo(px - s, py); g.lineTo(px + s, py); g.moveTo(px, py - s); g.lineTo(px, py + s); g.stroke();
  }
  g.restore();
}

export function bracketBox(g, x, y, w, h, { bracketLen = 34, hatch = false, color = 'rgba(165, 222, 202, 0.88)' } = {}) {
  g.save();
  if (hatch) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.strokeStyle = 'rgba(85, 195, 155, 0.09)';
    g.lineWidth = 1;
    for (let d = -h; d < w + h; d += 12) {
      g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d - h, y + h); g.stroke();
    }
    g.restore();
  }
  g.strokeStyle = 'rgba(55, 165, 190, 0.30)';
  g.lineWidth = 1.0;
  g.strokeRect(x, y, w, h);
  g.strokeStyle = color;
  g.lineWidth = 2.0;
  const b = Math.min(bracketLen, w * 0.35, h * 0.35);
  g.beginPath();
  g.moveTo(x, y + b); g.lineTo(x, y); g.lineTo(x + b, y);
  g.moveTo(x + w - b, y); g.lineTo(x + w, y); g.lineTo(x + w, y + b);
  g.moveTo(x, y + h - b); g.lineTo(x, y + h); g.lineTo(x + b, y + h);
  g.moveTo(x + w - b, y + h); g.lineTo(x + w, y + h); g.lineTo(x + w, y + h - b);
  g.stroke();
  g.restore();
}

export function coordBadge(g, x, y, lx = x, ly = y, { text = null } = {}) {
  const txt = text ?? `x: ${Math.round(lx)} y: ${Math.round(ly)}`;
  g.save();
  g.font = `500 10.5px ${TYPE.mono}`;
  const tw = g.measureText(txt).width;
  const bw = Math.max(58, tw + 10), bh = 16;
  g.fillStyle = '#0e1b52';
  g.fillRect(x, y - bh, bw, bh);
  g.strokeStyle = 'rgba(58, 112, 220, 0.62)';
  g.lineWidth = 0.8;
  g.strokeRect(x, y - bh, bw, bh);
  g.fillStyle = '#9ecaf8';
  g.textBaseline = 'middle';
  g.fillText(txt, x + 5, y - bh / 2 + 0.5);
  g.restore();
}

export function hudCaptionPlate(g, title, subtitle = '', {
  x = 960, y = 948, align = 'center', accent = PALETTE.ink, alpha = 1.0, titleSize = 44, subSize = 18
} = {}) {
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha = alpha;
  g.font = `300 ${titleSize}px ${TYPE.display}`;
  const tw1 = g.measureText(title).width;
  g.font = `500 ${subSize}px ${TYPE.mono}`;
  const tw2 = subtitle ? g.measureText(subtitle).width : 0;
  const padX = 28, padY = 16;
  const boxW = Math.max(tw1, tw2) + padX * 2;
  const boxH = titleSize + (subtitle ? subSize + 14 : 0) + padY * 2;
  const bx = align === 'center' ? x - boxW / 2 : align === 'right' ? x - boxW : x;
  const by = y - boxH / 2;

  g.fillStyle = 'rgba(6, 7, 6, 0.86)';
  g.fillRect(bx, by, boxW, boxH);
  g.strokeStyle = 'rgba(132, 136, 136, 0.35)';
  g.lineWidth = 1;
  g.strokeRect(bx, by, boxW, boxH);

  // Subtle corner ticks in active signal hue
  g.strokeStyle = accent;
  g.lineWidth = 2;
  const b = 12;
  g.beginPath();
  g.moveTo(bx, by + b); g.lineTo(bx, by); g.lineTo(bx + b, by);
  g.moveTo(bx + boxW - b, by); g.lineTo(bx + boxW, by); g.lineTo(bx + boxW, by + b);
  g.moveTo(bx, by + boxH - b); g.lineTo(bx, by + boxH); g.lineTo(bx + b, by + boxH);
  g.moveTo(bx + boxW - b, by + boxH); g.lineTo(bx + boxW, by + boxH); g.lineTo(bx + boxW, by + boxH - b);
  g.stroke();

  g.textAlign = align;
  g.textBaseline = 'top';
  const tx = align === 'center' ? x : align === 'right' ? bx + boxW - padX : bx + padX;
  g.font = `300 ${titleSize}px ${TYPE.display}`;
  g.fillStyle = '#edf0f2';
  g.fillText(title, tx, by + padY);
  if (subtitle) {
    g.font = `500 ${subSize}px ${TYPE.mono}`;
    g.fillStyle = accent;
    g.fillText(subtitle, tx, by + padY + titleSize + 10);
  }
  g.restore();
  return { x0: bx, y0: by, x1: bx + boxW, y1: by + boxH };
}

export function bufferTear(g, srcCanvas, {
  centerBands = [[260, 375], [700, 810]],
  stripX = 1320, stripW = 140,
  stripBands = [[375, 520], [580, 700]],
  labels = [[1330, 455, '24x18'], [1330, 650, '14x11']]
} = {}) {
  g.save();
  g.fillStyle = PALETTE.ground;
  g.fillRect(0, 0, 1920, 1080);
  for (const [y0, y1] of centerBands) {
    g.drawImage(srcCanvas, 620, y0, 680, y1 - y0, 620, y0, 680, y1 - y0);
  }
  for (const [y0, y1] of stripBands) {
    g.drawImage(srcCanvas, 940, y0, stripW, y1 - y0, stripX, y0, stripW, y1 - y0);
  }
  g.font = `400 16px ${TYPE.text}`;
  for (const [lx, ly, txt] of labels) {
    const tw = g.measureText(txt).width;
    g.fillStyle = 'rgba(6, 7, 6, 0.88)';
    g.fillRect(lx - 2, ly - 11, tw + 6, 20);
    g.fillStyle = '#e2e5e8';
    g.fillText(txt, lx, ly + 4);
  }
  g.restore();
}
