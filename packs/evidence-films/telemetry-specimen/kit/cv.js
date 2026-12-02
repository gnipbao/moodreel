// Pixel-driven CV blobs, motion diff, feature mesh, and live optical waveforms.
const AW = 320, AH = 180;
const SX = 1920 / AW, SY = 1080 / AH;

const cvCanvas = document.createElement('canvas');
cvCanvas.width = AW;
cvCanvas.height = AH;
const cvCtx = cvCanvas.getContext('2d', { willReadFrequently: true });

function readLuma(srcCanvas) {
  cvCtx.setTransform(1, 0, 0, 1, 0, 0);
  cvCtx.drawImage(srcCanvas, 0, 0, AW, AH);
  const data = cvCtx.getImageData(0, 0, AW, AH).data;
  const luma = new Uint8Array(AW * AH);
  for (let i = 0, p = 0; i < luma.length; i++, p += 4) {
    luma[i] = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
  }
  return luma;
}

// 1. Real 4-connected Connected-Component Blob Detector on bright luminance clusters
export function detectRealBlobs(srcCanvas, {
  thresh = 95,
  minArea = 6,
  maxArea = 4500,
  maxCount = 24,
  roi = [20, 10, 300, 170],
} = {}) {
  const luma = readLuma(srcCanvas);
  const visited = new Uint8Array(AW * AH);
  const [rx0, ry0, rx1, ry1] = roi;
  const qx = new Int16Array(AW * AH);
  const qy = new Int16Array(AW * AH);
  const blobs = [];

  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const idx = y * AW + x;
      if (visited[idx] || luma[idx] < thresh) continue;
      visited[idx] = 1;
      let head = 0, tail = 0;
      qx[tail] = x; qy[tail] = y; tail++;
      let x0 = x, x1 = x, y0 = y, y1 = y, sumX = 0, sumY = 0, sumL = 0, area = 0;

      while (head < tail) {
        const cx = qx[head], cy = qy[head]; head++;
        const l = luma[cy * AW + cx];
        area++; sumX += cx; sumY += cy; sumL += l;
        if (cx < x0) x0 = cx; if (cx > x1) x1 = cx;
        if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
        if (cx > rx0) {
          const ni = cy * AW + (cx - 1);
          if (!visited[ni] && luma[ni] >= thresh) { visited[ni] = 1; qx[tail] = cx - 1; qy[tail] = cy; tail++; }
        }
        if (cx + 1 < rx1) {
          const ni = cy * AW + (cx + 1);
          if (!visited[ni] && luma[ni] >= thresh) { visited[ni] = 1; qx[tail] = cx + 1; qy[tail] = cy; tail++; }
        }
        if (cy > ry0) {
          const ni = (cy - 1) * AW + cx;
          if (!visited[ni] && luma[ni] >= thresh) { visited[ni] = 1; qx[tail] = cx; qy[tail] = cy - 1; tail++; }
        }
        if (cy + 1 < ry1) {
          const ni = (cy + 1) * AW + cx;
          if (!visited[ni] && luma[ni] >= thresh) { visited[ni] = 1; qx[tail] = cx; qy[tail] = cy + 1; tail++; }
        }
      }

      if (area >= minArea && area <= maxArea) {
        const bw = Math.max(12, Math.round((x1 - x0 + 1) * SX));
        const bh = Math.max(12, Math.round((y1 - y0 + 1) * SY));
        blobs.push({
          x: Math.round(x0 * SX),
          y: Math.round(y0 * SY),
          w: bw,
          h: bh,
          cx: Math.round((sumX / area) * SX),
          cy: Math.round((sumY / area) * SY),
          area,
          score: area * (sumL / area),
        });
      }
    }
  }

  blobs.sort((a, b) => b.score - a.score);
  return blobs.slice(0, maxCount);
}

// 1b. Adaptive Local-Contrast Blob Detector (OpenCV ADAPTIVE_THRESH_MEAN style via O(1) integral image)
export function detectAdaptiveBlobs(srcCanvas, {
  minLuma = 28,
  deltaThresh = 16,
  minArea = 5,
  maxArea = 460,
  maxCount = 26,
  roi = [48, 12, 272, 168],
} = {}) {
  const luma = readLuma(srcCanvas);
  const [rx0, ry0, rx1, ry1] = roi;
  const mask = new Uint8Array(AW * AH);

  const W1 = AW + 1;
  const integ = new Int32Array(W1 * (AH + 1));
  for (let y = 0; y < AH; y++) {
    let rowSum = 0;
    for (let x = 0; x < AW; x++) {
      rowSum += luma[y * AW + x];
      integ[(y + 1) * W1 + (x + 1)] = integ[y * W1 + (x + 1)] + rowSum;
    }
  }
  const rad = 5;
  for (let y = Math.max(rad, ry0); y < Math.min(AH - rad, ry1); y++) {
    for (let x = Math.max(rad, rx0); x < Math.min(AW - rad, rx1); x++) {
      const idx = y * AW + x;
      const v = luma[idx];
      if (v < minLuma) continue;
      const ax0 = x - rad, ay0 = y - rad, ax1 = x + rad + 1, ay1 = y + rad + 1;
      const sum = integ[ay1 * W1 + ax1] - integ[ay0 * W1 + ax1] - integ[ay1 * W1 + ax0] + integ[ay0 * W1 + ax0];
      const mean = sum / ((2 * rad + 1) * (2 * rad + 1));
      if (v - mean >= deltaThresh) mask[idx] = 1;
    }
  }

  const visited = new Uint8Array(AW * AH);
  const qx = new Int16Array(AW * AH);
  const qy = new Int16Array(AW * AH);
  const blobs = [];

  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const idx = y * AW + x;
      if (visited[idx] || !mask[idx]) continue;
      visited[idx] = 1;
      let head = 0, tail = 0;
      qx[tail] = x; qy[tail] = y; tail++;
      let x0 = x, x1 = x, y0 = y, y1 = y, sumX = 0, sumY = 0, sumL = 0, area = 0;

      while (head < tail) {
        const cx = qx[head], cy = qy[head]; head++;
        const l = luma[cy * AW + cx];
        area++; sumX += cx; sumY += cy; sumL += l;
        if (cx < x0) x0 = cx; if (cx > x1) x1 = cx;
        if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
        const neigh = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
        for (const [nx, ny] of neigh) {
          if (nx >= rx0 && nx < rx1 && ny >= ry0 && ny < ry1) {
            const ni = ny * AW + nx;
            if (!visited[ni] && mask[ni]) {
              visited[ni] = 1; qx[tail] = nx; qy[tail] = ny; tail++;
            }
          }
        }
      }

      if (area >= minArea && area <= maxArea) {
        const bw = Math.max(24, Math.round((x1 - x0 + 2) * SX));
        const bh = Math.max(22, Math.round((y1 - y0 + 2) * SY));
        blobs.push({
          x: Math.round(x0 * SX),
          y: Math.round(y0 * SY),
          w: bw,
          h: bh,
          cx: Math.round((sumX / area) * SX),
          cy: Math.round((sumY / area) * SY),
          area,
          score: area * (sumL / area),
        });
      }
    }
  }

  blobs.sort((a, b) => b.score - a.score);
  const picked = [];
  for (const b of blobs) {
    let overlap = false;
    for (const p of picked) {
      const ox = Math.max(0, Math.min(b.x + b.w, p.x + p.w) - Math.max(b.x, p.x));
      const oy = Math.max(0, Math.min(b.y + b.h, p.y + p.h) - Math.max(b.y, p.y));
      if (ox * oy > 0.42 * Math.min(b.w * b.h, p.w * p.h)) { overlap = true; break; }
    }
    if (!overlap) picked.push(b);
    if (picked.length >= maxCount) break;
  }
  return picked;
}

// 2. Real Sobel High-Gradient Feature / Corner Point Detector
export function detectEdgeFeatures(srcCanvas, {
  gradThresh = 55,
  minLuma = 35,
  minDistPx = 42,
  maxCount = 40,
  roi = [24, 12, 296, 168],
} = {}) {
  const luma = readLuma(srcCanvas);
  const [rx0, ry0, rx1, ry1] = roi;
  const cands = [];

  for (let y = Math.max(1, ry0); y < Math.min(AH - 1, ry1); y += 2) {
    for (let x = Math.max(1, rx0); x < Math.min(AW - 1, rx1); x += 2) {
      const i = y * AW + x;
      if (luma[i] < minLuma) continue;
      const gx = -luma[i - AW - 1] + luma[i - AW + 1] - 2 * luma[i - 1] + 2 * luma[i + 1] - luma[i + AW - 1] + luma[i + AW + 1];
      const gy = -luma[i - AW - 1] - 2 * luma[i - AW] - luma[i - AW + 1] + luma[i + AW - 1] + 2 * luma[i + AW] + luma[i + AW + 1];
      const mag = Math.abs(gx) + Math.abs(gy);
      if (mag >= gradThresh) cands.push([x * SX, y * SY, mag, luma[i]]);
    }
  }

  cands.sort((a, b) => b[2] - a[2]);
  const picked = [];
  const d2 = minDistPx * minDistPx;
  for (let i = 0; i < cands.length && picked.length < maxCount; i++) {
    const [px, py, mag, lum] = cands[i];
    let ok = true;
    for (let j = 0; j < picked.length; j++) {
      const dx = px - picked[j][0], dy = py - picked[j][1];
      if (dx * dx + dy * dy < d2) { ok = false; break; }
    }
    if (ok) picked.push([Math.round(px), Math.round(py), mag, lum]);
  }
  return picked;
}

// 3. Real Bright-Pixel Dense Sampler
export function sampleBrightCoords(srcCanvas, {
  thresh = 55,
  stepPx = 4,
  maxCount = 210,
  roi = [60, 20, 260, 160],
} = {}) {
  const luma = readLuma(srcCanvas);
  const [rx0, ry0, rx1, ry1] = roi;
  const pts = [];
  for (let y = ry0; y < ry1; y += stepPx) {
    for (let x = rx0; x < rx1; x += stepPx) {
      const l = luma[y * AW + x];
      if (l >= thresh) pts.push([Math.round(x * SX), Math.round(y * SY), l]);
    }
  }
  if (pts.length > maxCount) {
    const out = [];
    const stride = pts.length / maxCount;
    for (let i = 0; i < maxCount; i++) out.push(pts[Math.floor(i * stride)]);
    return out;
  }
  return pts;
}

// 4. NEW: Real Optical Luminance Waveform Scope Extractor (horizontal + vertical real pixel energy!)
export function extractLumaProfiles(srcCanvas, { binsX = 160, binsY = 90 } = {}) {
  const luma = readLuma(srcCanvas);
  const profX = new Float32Array(binsX);
  const peakX = new Float32Array(binsX);
  const profY = new Float32Array(binsY);
  const peakY = new Float32Array(binsY);

  for (let bx = 0; bx < binsX; bx++) {
    const x0 = Math.floor((bx / binsX) * AW);
    const x1 = Math.max(x0 + 1, Math.floor(((bx + 1) / binsX) * AW));
    let sum = 0, cnt = 0, pk = 0;
    for (let x = x0; x < x1; x++) {
      for (let y = 0; y < AH; y++) {
        const v = luma[y * AW + x];
        sum += v; cnt++;
        if (v > pk) pk = v;
      }
    }
    profX[bx] = (sum / Math.max(1, cnt)) / 255;
    peakX[bx] = pk / 255;
  }

  for (let by = 0; by < binsY; by++) {
    const y0 = Math.floor((by / binsY) * AH);
    const y1 = Math.max(y0 + 1, Math.floor(((by + 1) / binsY) * AH));
    let sum = 0, cnt = 0, pk = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < AW; x++) {
        const v = luma[y * AW + x];
        sum += v; cnt++;
        if (v > pk) pk = v;
      }
    }
    profY[by] = (sum / Math.max(1, cnt)) / 255;
    peakY[by] = pk / 255;
  }

  return { profX, peakX, profY, peakY };
}

// 5. NEW: Real Optical Waveform Scope Renderer (draws authentic Tektronix/TouchDesigner edge waveforms)
export function drawWaveformScopes(g, profiles, {
  color = 'rgba(233, 171, 137, 0.78)',
  peakColor = 'rgba(233, 171, 137, 0.26)',
  bottomY = 1048,
  rightX = 1886,
  ampX = 76,
  ampY = 92,
  showBottom = true,
  showRight = true,
} = {}) {
  const { profX, peakX, profY, peakY } = profiles;
  g.save();
  if (showBottom) {
    const x0 = 96, x1 = 1824;
    // Faint baseline
    g.strokeStyle = peakColor;
    g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(x0, bottomY); g.lineTo(x1, bottomY); g.stroke();
    // Peak envelope trace
    g.beginPath();
    for (let i = 0; i < peakX.length; i++) {
      const px = x0 + (i / (peakX.length - 1)) * (x1 - x0);
      const py = bottomY - peakX[i] * ampX * 0.65;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    // Crisp mean-energy waveform
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i < profX.length; i++) {
      const px = x0 + (i / (profX.length - 1)) * (x1 - x0);
      const py = bottomY - profX[i] * ampX * 1.45;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }

  if (showRight) {
    const y0 = 78, y1 = 998;
    g.strokeStyle = peakColor;
    g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(rightX, y0); g.lineTo(rightX, y1); g.stroke();
    g.beginPath();
    for (let i = 0; i < peakY.length; i++) {
      const py = y0 + (i / (peakY.length - 1)) * (y1 - y0);
      const px = rightX - peakY[i] * ampY * 0.65;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i < profY.length; i++) {
      const py = y0 + (i / (profY.length - 1)) * (y1 - y0);
      const px = rightX - profY[i] * ampY * 1.45;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
}


export function drawFeatureMesh(g, pts, {
  k = 3,
  minDist = 42,
  maxDist = 290,
  stroke = 'rgba(232, 238, 244, 0.36)',
  nodeColor = 'rgba(244, 248, 252, 0.86)',
  labelEvery = 3,
} = {}) {
  if (pts.length < 3) return;
  g.save();
  const seen = new Set();
  g.strokeStyle = stroke;
  g.lineWidth = 1.05;

  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const dists = [];
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      const d = Math.hypot(pts[j][0] - ax, pts[j][1] - ay);
      if (d >= minDist && d <= maxDist) dists.push([d, j]);
    }
    dists.sort((a, b) => a[0] - b[0]);
    for (let m = 0; m < Math.min(k, dists.length); m++) {
      const j = dists[m][1];
      const key = i < j ? `${i}:${j}` : `${j}:${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      g.beginPath();
      g.moveTo(ax, ay);
      g.lineTo(pts[j][0], pts[j][1]);
      g.stroke();
    }
  }

  g.font = '400 13px "JetBrains Mono", Menlo, monospace';
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = pts[i];
    g.fillStyle = nodeColor;
    g.fillRect(px - 2.5, py - 2.5, 5, 5);
    if (labelEvery > 0 && i % labelEvery === 0) {
      g.fillStyle = 'rgba(6, 7, 6, 0.72)';
      g.fillRect(px + 6, py - 14, 96, 16);
      g.fillStyle = nodeColor;
      g.fillText(`${px},${py}`, px + 10, py - 2);
    }
  }
  g.restore();
}

// 7. NEW: True Frame-Difference Motion Blob Detector (locks live onto MOVING pedestrians, cars, swarms, MRI slices!)
const prevCvCanvas = document.createElement('canvas');
prevCvCanvas.width = AW;
prevCvCanvas.height = AH;
const prevCvCtx = prevCvCanvas.getContext('2d', { willReadFrequently: true });

function readLumaPair(prevCanvas, currCanvas) {
  prevCvCtx.setTransform(1, 0, 0, 1, 0, 0);
  prevCvCtx.drawImage(prevCanvas, 0, 0, AW, AH);
  const d0 = prevCvCtx.getImageData(0, 0, AW, AH).data;

  cvCtx.setTransform(1, 0, 0, 1, 0, 0);
  cvCtx.drawImage(currCanvas, 0, 0, AW, AH);
  const d1 = cvCtx.getImageData(0, 0, AW, AH).data;

  const diff = new Uint8Array(AW * AH);
  const curr = new Uint8Array(AW * AH);
  for (let i = 0, p = 0; i < diff.length; i++, p += 4) {
    const l0 = (d0[p] * 77 + d0[p + 1] * 150 + d0[p + 2] * 29) >> 8;
    const l1 = (d1[p] * 77 + d1[p + 1] * 150 + d1[p + 2] * 29) >> 8;
    curr[i] = l1;
    diff[i] = Math.abs(l1 - l0);
  }
  return { diff, curr };
}

export function detectMotionBlobs(prevCanvas, currCanvas, {
  diffThresh = 18,
  minArea = 4,
  maxArea = 650,
  maxCount = 28,
  roi = [24, 14, 296, 166],
} = {}) {
  const { diff, curr } = readLumaPair(prevCanvas, currCanvas);
  const [rx0, ry0, rx1, ry1] = roi;
  const visited = new Uint8Array(AW * AH);
  const qx = new Int16Array(AW * AH);
  const qy = new Int16Array(AW * AH);
  const blobs = [];

  for (let y = ry0; y < ry1; y++) {
    for (let x = rx0; x < rx1; x++) {
      const idx = y * AW + x;
      if (visited[idx] || diff[idx] < diffThresh) continue;
      visited[idx] = 1;
      let head = 0, tail = 0;
      qx[tail] = x; qy[tail] = y; tail++;
      let x0 = x, x1 = x, y0 = y, y1 = y, sumX = 0, sumY = 0, sumD = 0, area = 0;

      while (head < tail) {
        const cx = qx[head], cy = qy[head]; head++;
        area++; sumX += cx; sumY += cy; sumD += diff[cy * AW + cx];
        if (cx < x0) x0 = cx; if (cx > x1) x1 = cx;
        if (cy < y0) y0 = cy; if (cy > y1) y1 = cy;
        // 8-neighborhood (dilation-like) so nearby moving pixels of a pedestrian/car merge cleanly!
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = cx + dx, ny = cy + dy;
            if (nx >= rx0 && nx < rx1 && ny >= ry0 && ny < ry1) {
              const ni = ny * AW + nx;
              if (!visited[ni] && diff[ni] >= diffThresh) {
                visited[ni] = 1; qx[tail] = nx; qy[tail] = ny; tail++;
              }
            }
          }
        }
      }

      if (area >= minArea && area <= maxArea) {
        const bw = Math.max(26, Math.round((x1 - x0 + 3) * SX));
        const bh = Math.max(26, Math.round((y1 - y0 + 3) * SY));
        blobs.push({
          x: Math.round(x0 * SX) - 4,
          y: Math.round(y0 * SY) - 4,
          w: bw,
          h: bh,
          cx: Math.round((sumX / area) * SX),
          cy: Math.round((sumY / area) * SY),
          area,
          score: area * (sumD / area) + curr[Math.round(sumY / area) * AW + Math.round(sumX / area)] * 0.25,
        });
      }
    }
  }

  blobs.sort((a, b) => b.score - a.score);
  const picked = [];
  for (const b of blobs) {
    let overlap = false;
    for (const p of picked) {
      const ox = Math.max(0, Math.min(b.x + b.w, p.x + p.w) - Math.max(b.x, p.x));
      const oy = Math.max(0, Math.min(b.y + b.h, p.y + p.h) - Math.max(b.y, p.y));
      if (ox * oy > 0.35 * Math.min(b.w * b.h, p.w * p.h)) { overlap = true; break; }
    }
    if (!overlap) picked.push(b);
    if (picked.length >= maxCount) break;
  }
  return picked;
}

// 8. NEW: Subtle God's-Eye Telemetry Altitude / Sensor Bar (ultra-minimal, never PPT clutter!)
export function drawAltitudeTicker(g, altText, sectorText, { accent = '#e9ab89', alpha = 0.86 } = {}) {
  g.save();
  g.globalAlpha = alpha;
  g.font = '500 13px "JetBrains Mono", Menlo, monospace';
  g.fillStyle = 'rgba(6, 7, 6, 0.72)';
  g.fillRect(46, 36, 260, 26);
  g.strokeStyle = 'rgba(132, 136, 136, 0.32)';
  g.lineWidth = 1;
  g.strokeRect(46, 36, 260, 26);

  // Small live indicator square
  g.fillStyle = accent;
  g.fillRect(56, 45, 7, 7);

  g.fillStyle = '#e8ecee';
  g.textBaseline = 'middle';
  g.fillText(`${altText}  ·  ${sectorText}`, 72, 49.5);
  g.restore();
}
