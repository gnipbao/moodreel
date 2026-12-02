// TELEMETRY // SPECIMEN (10⁻⁶ m -> 10¹⁷ m) — 20.0s, 15 fps, 1920x1080
// Five-Act Scale-Ascent Audiovisual Piece in evolved Telemetry Specimen style:
// 14 real NASA/JWST/Wikimedia scientific specimens + real per-frame pixel-driven CV, triangulation mesh,
// real optical luma waveform scopes & 3D-tilted multi-palette GLSL Rutt-Etra CRT interferometry.
import { stage, texts } from './kit/stage.js';
import { clamp, lerp, tween, rng } from './kit/core.js';
import { PALETTE, TYPE, TEXTURE } from './kit/tokens.js';
import { grain, bloom } from './kit/texture.js';
import { THREE } from './kit/three.js';
import { frostedChamber } from './kit/specimen.js';
import {
  crosshairAxes, floatSquare, redXBox, crosshairNode, circuitTrace,
  reticleLens, iceDot, nodeGraph, blobTrack, bracketBox, coordBadge, bufferTear,
} from './kit/telemetry.js';
import {
  detectRealBlobs, detectAdaptiveBlobs, detectEdgeFeatures, sampleBrightCoords,
  extractLumaProfiles, drawWaveformScopes, drawFeatureMesh,
} from './kit/cv.js';
import { createImageContourPass, CONTOUR_PALETTES } from './kit/contour.js';

const W = 1920, H = 1080;

// Shared WebGL renderer (single context across 3D silicon die monolith + 3D-tilted GLSL interferometer)
const glCanvas = document.createElement('canvas');
glCanvas.width = W;
glCanvas.height = H;
const glRenderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
  alpha: true,
});
glRenderer.setPixelRatio(1);
glRenderer.setSize(W, H, false);
glRenderer.outputColorSpace = THREE.SRGBColorSpace;
glRenderer.toneMapping = THREE.ACESFilmicToneMapping;
glRenderer.toneMappingExposure = 1.12;

// Offscreen clean specimen canvas (analyzed live on every frame by cv_engine.js!)
const specCanvas = document.createElement('canvas');
specCanvas.width = W;
specCanvas.height = H;
const sg = specCanvas.getContext('2d');

// Offscreen composite canvas for authentic horizontal bufferTear glitch cuts
const tearCanvas = document.createElement('canvas');
tearCanvas.width = W;
tearCanvas.height = H;
const tg = tearCanvas.getContext('2d');

// Upgraded 3D-tilted multi-palette GLSL Rutt-Etra contour pass
const contourPass = createImageContourPass();

// 3D Gunmetal Silicon Microprocessor Die Monolith (Act I & Act IV strobe)
const dieScene = new THREE.Scene();
const dieCamera = new THREE.PerspectiveCamera(32, W / H, 0.1, 100);
dieCamera.position.set(0, 0, 5.4);

const dieKey = new THREE.DirectionalLight('#f4f7fc', 2.45);
dieKey.position.set(-2.8, 2.8, 3.4);
dieScene.add(dieKey);

const dieRim = new THREE.DirectionalLight('#9ec2e6', 2.05);
dieRim.position.set(3.4, -1.6, 2.0);
dieScene.add(dieRim);

const dieBackRim = new THREE.DirectionalLight('#e9ab89', 0.95);
dieBackRim.position.set(-2.4, -2.2, -1.8);
dieScene.add(dieBackRim);

dieScene.add(new THREE.AmbientLight('#14171c', 0.65));

let dieGroup = null;
let dieMatFront = null;

function buildDieMonolith(dieImg) {
  const tex = new THREE.Texture(dieImg);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  const bump = new THREE.Texture(dieImg);
  bump.anisotropy = 8;
  bump.needsUpdate = true;

  dieMatFront = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#666d76'),
    map: tex,
    bumpMap: bump,
    bumpScale: 0.068,
    metalness: 0.86,
    roughness: 0.24,
    emissive: new THREE.Color('#7a8490'),
    emissiveMap: tex,
    emissiveIntensity: 0.16,
  });

  const edgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c2026'),
    metalness: 0.94,
    roughness: 0.18,
    emissive: new THREE.Color('#303640'),
    emissiveIntensity: 0.14,
  });

  dieGroup = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(2.38, 2.38, 0.20),
    [edgeMat, edgeMat, edgeMat, edgeMat, dieMatFront, dieMatFront]
  );
  dieGroup.add(slab);

  const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.39, 2.39, 0.205));
  dieGroup.add(new THREE.LineSegments(
    borderGeo,
    new THREE.LineBasicMaterial({ color: '#9aa4b0', transparent: true, opacity: 0.44 })
  ));
  dieScene.add(dieGroup);
}

// =============================================================================
// REUSABLE SPECIMEN & TELEMETRY RENDERING HELPERS
// =============================================================================

function drawCenteredImage(ctx, img, {
  cx = W / 2, cy = H / 2, scale = 1.0, fitHeight = H, rot = 0, alpha = 1.0, filter = 'none',
} = {}) {
  const k = (fitHeight / img.height) * scale;
  const dw = img.width * k;
  const dh = img.height * k;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.filter = filter;
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function circularDarkFade(ctx, cx, cy, rIn, rOut) {
  ctx.save();
  const gr = ctx.createRadialGradient(cx, cy, rIn, cx, cy, rOut);
  gr.addColorStop(0.0, 'rgba(6, 7, 6, 0.0)');
  gr.addColorStop(0.65, 'rgba(6, 7, 6, 0.34)');
  gr.addColorStop(0.92, 'rgba(6, 7, 6, 0.92)');
  gr.addColorStop(1.0, 'rgba(6, 7, 6, 1.0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function renderDieSpecimen(yaw, pitch, scale, keyX = -2.6, emissiveBoost = 0.16) {
  dieGroup.rotation.set(pitch, yaw, 0.04 * Math.sin(yaw * 1.4));
  dieGroup.scale.setScalar(scale);
  dieKey.position.set(keyX, 2.7, 3.6);
  dieMatFront.emissiveIntensity = emissiveBoost;
  glRenderer.setClearColor(0x000000, 0);
  glRenderer.clear();
  glRenderer.render(dieScene, dieCamera);

  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  sg.drawImage(glCanvas, 0, 0);
}

function renderPollenSpecimen(img, { scale = 1.04, rot = 0, contrast = 1.14, brightness = 1.10 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx: W / 2, cy: H / 2 + 4, scale, fitHeight: 1320, rot,
    filter: `contrast(${contrast}) brightness(${brightness})`,
  });
  circularDarkFade(sg, W / 2, H / 2, 310, 575);
}

function renderNautilusSpecimen(img, { scale = 1.02, rot = 0 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx: W / 2, cy: H / 2, scale, fitHeight: 1120, rot,
    filter: 'contrast(1.16) brightness(1.06)',
  });
  circularDarkFade(sg, W / 2, H / 2, 260, 515);
}

function renderDiatomSpecimen(img, { scale = 1.06, rot = 0 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx: W / 2, cy: H / 2, scale, fitHeight: 1080, rot,
    filter: 'contrast(1.24) brightness(1.12)',
  });
  circularDarkFade(sg, W / 2, H / 2, 290, 560);
}

function renderJellySpecimen(img, { cx = W / 2, cy = H / 2, scale = 1.02, rot = 0 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx, cy, scale, fitHeight: 1040, rot,
    filter: 'contrast(1.14) saturate(1.08) brightness(1.08)',
  });
  circularDarkFade(sg, W / 2, H / 2, 360, 740);
}

function renderIrisSpecimen(img, { scale = 1.06, rot = 0, mode = 'amber', brightBoost = 1.0 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  const filter = mode === 'emerald'
    ? `hue-rotate(115deg) saturate(1.45) contrast(1.30) brightness(${(1.06 * brightBoost).toFixed(2)})`
    : `contrast(1.26) saturate(0.90) brightness(${(0.98 * brightBoost).toFixed(2)})`;
  drawCenteredImage(sg, img, {
    cx: W / 2 + 56, cy: H / 2 + 28, scale, fitHeight: 1040, rot, filter,
  });
  circularDarkFade(sg, W / 2, H / 2, 310, 720);
}

function renderHead2Specimen(img, { scale = 1.02, cy = H / 2 + 12 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx: W / 2, cy, scale, fitHeight: 1020,
    filter: 'contrast(1.16) brightness(1.22)',
  });
  circularDarkFade(sg, W / 2, H / 2, 340, 690);
}

function renderSolarSpecimen(img, { scale = 1.04, rot = 0, mode = 'amber', brightBoost = 1.0, fitHeight = 1020 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  const filter = mode === 'emerald'
    ? `hue-rotate(138deg) saturate(1.25) contrast(1.26) brightness(${(0.96 * brightBoost).toFixed(2)})`
    : `saturate(0.72) sepia(0.28) contrast(1.28) brightness(${(0.74 * brightBoost).toFixed(2)})`;
  drawCenteredImage(sg, img, { cx: W / 2, cy: H / 2, scale, fitHeight, rot, filter });
  circularDarkFade(sg, W / 2, H / 2, 135 * scale, 575 * scale);
}

function renderNebulaSpecimen(img, { scale = 1.04, rot = 0, fitHeight = 1040 } = {}) {
  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.fillStyle = PALETTE.ground;
  sg.fillRect(0, 0, W, H);
  drawCenteredImage(sg, img, {
    cx: W / 2, cy: H / 2, scale, fitHeight, rot,
    filter: 'contrast(1.18) saturate(1.10) brightness(1.02)',
  });
  circularDarkFade(sg, W / 2, H / 2, 310, 650);
}

function renderContourSpecimen(img, {
  palette = 'emerald', zoom = 1.0, panX = 0, panY = 0, time = 0,
  freq = 355, disp = 34, gamma = 0.88, tiltX = 0.0, tiltY = 0.0, cross = 0.0,
} = {}) {
  const pal = CONTOUR_PALETTES[palette] || CONTOUR_PALETTES.emerald;
  contourPass.setTexture(img);
  contourPass.uniforms.uZoom.value = zoom;
  contourPass.uniforms.uPan.value.set(panX, panY);
  contourPass.uniforms.uTime.value = time;
  contourPass.uniforms.uFreq.value = freq;
  contourPass.uniforms.uDisp.value = disp;
  contourPass.uniforms.uGamma.value = gamma;
  contourPass.uniforms.uTilt.value.set(tiltX, tiltY);
  contourPass.uniforms.uCross.value = cross;
  contourPass.uniforms.uDark.value.set(...pal.dark);
  contourPass.uniforms.uMid.value.set(...pal.mid);
  contourPass.uniforms.uPeak.value.set(...pal.peak);

  glRenderer.setClearColor(0x060706, 1);
  glRenderer.clear();
  glRenderer.render(contourPass.scene, contourPass.camera);

  sg.setTransform(1, 0, 0, 1, 0, 0);
  sg.drawImage(glCanvas, 0, 0);
}

function extractCleanBlobs(src, {
  minLuma = 34, deltaThresh = 15, minArea = 5, maxArea = 480, maxCount = 24, roi = [52, 12, 268, 168],
} = {}) {
  const adaptive = detectAdaptiveBlobs(src, { minLuma, deltaThresh, minArea, maxArea, maxCount, roi });
  if (adaptive.length >= 6) return adaptive;
  return detectRealBlobs(src, { thresh: 74, minArea: 4, maxArea: 950, maxCount, roi });
}

function drawRedXMatrix(ctx, blobs, { maxBoxes = 22, alpha = 0.56 } = {}) {
  const n = Math.min(maxBoxes, blobs.length);
  for (let i = 0; i < n; i++) {
    const b = blobs[i];
    const pad = i < 6 ? 12 : 6;
    const x = b.x - pad, y = b.y - pad;
    const w = b.w + pad * 2, h = b.h + pad * 2;
    const showLabel = w >= 46 || h >= 44 || i < 5;
    redXBox(ctx, x, y, w, h, showLabel ? `${w}x${h}` : null, { alpha });
  }
}

function drawRealCoordCloud(g, pts, { drawBounds = true, boxLabel = null, seed = 77, color = '#f4f6f8' } = {}) {
  if (!pts.length) return;
  const rand = rng(seed);
  g.save();
  if (drawBounds) {
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (const [px, py] of pts) {
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const bx = x0 - 16, by = y0 - 12;
    const bw = Math.min(260, (x1 - x0) * 0.44);
    const bh = Math.min(185, (y1 - y0) * 0.38);
    g.strokeStyle = 'rgba(225, 232, 238, 0.62)';
    g.lineWidth = 1.5;
    g.strokeRect(bx, by, bw, bh);
    if (boxLabel) {
      g.font = `400 17px ${TYPE.mono}`;
      g.fillStyle = color;
      g.fillText(boxLabel, bx + 8, by - 10);
    }
  }
  g.font = `400 16px ${TYPE.text}`;
  for (let i = 0; i < pts.length; i++) {
    const [px, py, luma] = pts[i];
    g.fillStyle = (luma > 100 || rand() > 0.28) ? color : 'rgba(186, 194, 202, 0.72)';
    g.fillText(`x: ${px} y: ${py}`, px - 40, py);
  }
  g.restore();
}

function drawOpticalCircuits(g, features, mode = 'amber', reveal = 1.0) {
  const stroke = mode === 'emerald' ? '#5ae2a8' : '#d22c42';
  const nodeCol = mode === 'emerald' ? '#b8fae0' : '#f0c896';

  const sortedX = [...features].sort((a, b) => a[0] - b[0]);
  const pL = sortedX[0] || [720, 440];
  const pR = sortedX[sortedX.length - 1] || [1190, 610];
  const pTop = [...features].sort((a, b) => a[1] - b[1])[0] || [975, 300];

  if (mode === 'amber') {
    const path1 = [[pL[0], pL[1]], [pL[0] - 190, pL[1]], [pL[0] - 190, pL[1] - 135], [320, pL[1] - 135]];
    const path2 = [[pR[0], pR[1]], [pR[0] + 160, pR[1]], [pR[0] + 160, pR[1] + 150], [1580, pR[1] + 150]];
    const path3 = [[pTop[0], pTop[1]], [pTop[0], 165], [1360, 165]];
    circuitTrace(g, path1, [[pL[0] - 190, pL[1] - 72, 'up'], [440, pL[1] - 135, 'left']], { stroke, arrowColor: nodeCol, reveal });
    circuitTrace(g, path2, [[pR[0] + 160, pR[1] + 75, 'down'], [1470, pR[1] + 150, 'right']], { stroke, arrowColor: nodeCol, reveal });
    circuitTrace(g, path3, [[1190, 165, 'right']], { stroke, arrowColor: nodeCol, reveal });
    crosshairNode(g, pL[0], pL[1], { filledRed: true, size: 30, color: nodeCol });
    crosshairNode(g, pR[0], pR[1], { filledRed: false, size: 32, color: nodeCol });
    crosshairNode(g, pTop[0], pTop[1], { filledRed: false, size: 26, color: nodeCol });
  } else {
    const pathA = [[pR[0], pR[1]], [pR[0], pR[1] + 140], [pR[0] + 190, pR[1] + 140], [pR[0] + 190, 910], [1640, 910]];
    const pathB = [[pL[0], pL[1]], [pL[0] - 140, pL[1]], [pL[0] - 140, 840], [400, 840]];
    circuitTrace(g, pathA, [[pR[0] + 100, pR[1] + 140, 'right'], [pR[0] + 190, 830, 'down']], { stroke, arrowColor: nodeCol, reveal });
    circuitTrace(g, pathB, [[pL[0] - 140, 680, 'down']], { stroke, arrowColor: nodeCol, reveal });
    crosshairNode(g, pR[0], pR[1], { filledRed: false, size: 34, color: nodeCol });
    crosshairNode(g, pL[0], pL[1], { filledRed: false, size: 28, color: nodeCol });
  }
}

function drawContourHud(g, spec, {
  t, topNum = 516, box = [610, 126, 700, 826], hatch = true, axisColor = 'rgba(26, 148, 206, 0.78)',
  bracketColor = 'rgba(165, 222, 202, 0.88)', waveColor = 'rgba(84, 188, 145, 0.72)',
  arcColor = 'rgba(72, 186, 178, 0.36)', maxBadges = 13, jitterX = 0,
} = {}) {
  crosshairAxes(g, 960 + jitterX, 539, { topLabel: String(topNum), color: axisColor });
  g.save();
  g.strokeStyle = arcColor;
  g.lineWidth = 1.4;
  const arcRot = t * 0.72;
  for (const [r, start, span] of [[245, -0.6 + arcRot, 1.15], [340, 2.1 - arcRot * 0.7, 0.95], [435, 0.5 + arcRot * 0.5, 0.72]]) {
    g.beginPath(); g.arc(960, 520, r, start, start + span); g.stroke();
  }
  g.restore();

  bracketBox(g, box[0], box[1], box[2], box[3], { bracketLen: 38, hatch, color: bracketColor });

  const ridges = detectEdgeFeatures(spec, {
    gradThresh: 52, minLuma: 40, minDistPx: 120, maxCount: maxBadges, roi: [56, 16, 264, 164],
  });
  for (const [px, py] of ridges) {
    coordBadge(g, px + 8, py - 4, px, py);
  }
  const prof = extractLumaProfiles(spec);
  drawWaveformScopes(g, prof, { color: waveColor, peakColor: waveColor.replace(/0\.\d+\)/, '0.20)'), showBottom: false, showRight: true });
}

// Finale text registration for moodreel verification
texts(t => {
  if (t >= 17.42) {
    return [
      { id: 'main-title', text: 'TELEMETRY', x0: 660, y0: 345, x1: 1260, y1: 425 },
      { id: 'scale-sub', text: 'SPECIMEN // 10⁻⁶ m → 10¹⁷ m', x0: 760, y0: 455, x1: 1160, y1: 492 },
    ];
  }
  return [];
});

stage({
  width: W,
  height: H,
  duration: 20.0,
  background: PALETTE.ground,
  images: {
    die: 'assets/die_clean.jpg',
    pollen: 'assets/pollen_clean.jpg',
    nautilus: 'assets/nautilus_clean.jpg',
    diatom: 'assets/diatom_clean.jpg',
    jelly: 'assets/jelly_clean.jpg',
    iris: 'assets/iris_clean.jpg',
    bust: 'assets/bust_clean.jpg',
    head2: 'assets/head2_clean.jpg',
    cme: 'assets/cme_clean.jpg',
    eclipse: 'assets/eclipse_clean.jpg',
    jwst: 'assets/jwst_clean.jpg',
    crab: 'assets/crab_clean.jpg',
    aurora: 'assets/aurora_clean.jpg',
    horizon: 'assets/horizon_clean.jpg',
  },
  prepare: async assets => {
    buildDieMonolith(assets.die);
  },
  draw: (g, t, assets) => {
    const f = Math.round(t * 15);
    g.fillStyle = PALETTE.ground;
    g.fillRect(0, 0, W, H);

    // =========================================================================
    // ACT I (0.000 - 4.200s, f 0-62): MICRO-MATTER & GEOMETRY (10^-6m -> 10^-1m)
    // =========================================================================
    if (t < 1.400) {
      // 1A: 3D Gunmetal Silicon Die Monolith
      const u = clamp(t / 1.38, 0, 1);
      const yaw = lerp(-0.78, 0.0, tween(t, 0.0, 1.32, 'power2.out'));
      const pitch = lerp(0.15, 0.0, tween(t, 0.0, 1.30, 'power2.out'));
      const scale = lerp(0.94, 1.08, u);
      renderDieSpecimen(yaw, pitch, scale, lerp(-3.0, -1.5, u), t >= 0.467 && t < 0.800 ? 0.28 : 0.16);

      if (t < 0.467) {
        // Real bright-pixel dense coordinate cloud + live dual-axis luma waveform!
        g.drawImage(specCanvas, 0, 0);
        const pts = sampleBrightCoords(specCanvas, { thresh: 30, stepPx: 4, maxCount: 200, roi: [54, 16, 266, 164] });
        drawRealCoordCloud(g, pts, { drawBounds: true, boxLabel: `${pts.length} LOCK`, seed: 7700 + f });
        const prof = extractLumaProfiles(specCanvas);
        drawWaveformScopes(g, prof, { color: 'rgba(218, 226, 234, 0.68)', peakColor: 'rgba(218, 226, 234, 0.20)' });
        floatSquare(g, Math.round(1360 + f * 7), Math.round(212 - f * 3), 52);
      } else if (t < 0.800) {
        // Raw rim-lit metallic die + specular corner flare + floating square
        g.drawImage(specCanvas, 0, 0);
        g.save();
        g.globalCompositeOperation = 'lighter';
        const gl = g.createRadialGradient(690, 262, 6, 690, 262, 185);
        gl.addColorStop(0, 'rgba(245, 248, 255, 0.48)');
        gl.addColorStop(0.36, 'rgba(200, 218, 236, 0.16)');
        gl.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = gl; g.fillRect(480, 70, 420, 380);
        g.restore();

        const edges = detectEdgeFeatures(specCanvas, { gradThresh: 66, minLuma: 38, minDistPx: 195, maxCount: 4 });
        g.save();
        g.font = `400 17px ${TYPE.text}`;
        g.fillStyle = 'rgba(232, 238, 244, 0.88)';
        for (const [px, py] of edges) {
          g.strokeStyle = 'rgba(220, 228, 236, 0.60)'; g.lineWidth = 1.2;
          g.strokeRect(px - 8, py - 8, 16, 16);
          g.fillText(`x: ${px} y: ${py}`, px + 14, py + 5);
        }
        g.restore();
        floatSquare(g, 1495, 342, 58);
      } else if (t < 1.267) {
        // Cascading adaptive-blob Crimson X + WxH matrix (8 -> 16 -> 24 on 0.80, 0.933, 1.067s!)
        g.drawImage(specCanvas, 0, 0);
        const blobs = extractCleanBlobs(specCanvas, { minLuma: 36, deltaThresh: 15, maxCount: 25 });
        const maxB = t < 0.933 ? 9 : t < 1.067 ? 17 : 25;
        drawRedXMatrix(g, blobs, { maxBoxes: maxB, alpha: 0.58 });
        floatSquare(g, 326, 742, 50);
      } else {
        // 1.267 - 1.400s (f 19-20): 2-frame violent horizontal bufferTear glitch!
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.drawImage(specCanvas, 0, 0);
        const blobs = extractCleanBlobs(specCanvas, { minLuma: 36, deltaThresh: 15, maxCount: 16 });
        drawRedXMatrix(tg, blobs, { maxBoxes: 15, alpha: 0.62 });
        const alt = f % 2 === 1;
        bufferTear(g, tearCanvas, {
          centerBands: alt ? [[205, 355], [680, 835]] : [[280, 425], [620, 765]],
          stripX: alt ? 1318 : 440,
          stripW: 156,
          stripBands: alt ? [[360, 520], [565, 690]] : [[420, 565], [755, 880]],
          labels: alt ? [[1330, 445, '42x26'], [1330, 638, '24x16']] : [[452, 496, '54x32'], [452, 822, '18x14']],
        });
      }
    }
    else if (t < 2.800) {
      // 1B: 16-bit SEM Spiky Pollen Grain
      if (t < 2.067) {
        // Creeping zoom + real-feature triangulation mesh + curved white Bezier nodeGraph!
        const u = clamp((t - 1.400) / 0.667, 0, 1);
        renderPollenSpecimen(assets.pollen, { scale: lerp(0.95, 1.07, u), rot: lerp(-0.08, 0.04, u) });
        g.drawImage(specCanvas, 0, 0);
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 54, minLuma: 38, minDistPx: 108, maxCount: 19, roi: [74, 16, 246, 164] });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 280, stroke: 'rgba(220, 228, 238, 0.34)', labelEvery: 0 });
        g.save();
        g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 4;
        nodeGraph(g, feats.slice(0, 14), { seed: 5100 + Math.floor((t - 1.4) * 4.5), showCoords: true, stroke: 'rgba(248, 250, 252, 0.90)' });
        g.restore();
      } else {
        // Instant +32 deg snap at 2.067s -> dark blobTrack + crisp white '+' crosshairs + waveform!
        const u = clamp((t - 2.067) / 0.733, 0, 1);
        renderPollenSpecimen(assets.pollen, { scale: lerp(1.15, 1.27, u), rot: 0.56 + lerp(0.0, 0.09, u), contrast: 1.18, brightness: 1.18 });
        g.drawImage(specCanvas, 0, 0);
        const spinePts = detectEdgeFeatures(specCanvas, { gradThresh: 58, minLuma: 34, minDistPx: 62, maxCount: 28, roi: [76, 18, 244, 162] });
        const trackPts = spinePts.map(([px, py, mag], idx) => [px, py, 46 + ((idx * 17) % 26), 44 + ((Math.round(mag) * 7) % 24)]);
        blobTrack(g, trackPts, { viewportBox: [375, 222, 1170, 592], bottomBracket: true });
        const prof = extractLumaProfiles(specCanvas);
        drawWaveformScopes(g, prof, { color: 'rgba(232, 238, 244, 0.58)', peakColor: 'rgba(232, 238, 244, 0.16)', showRight: false });
      }
    }
    else if (t < 4.200) {
      // 1C: Chambered Nautilus Fibonacci Spiral -> 2-frame SEM Diatom flash cut at 4.067-4.200s!
      if (t < 4.067) {
        const u = clamp((t - 2.800) / 1.267, 0, 1);
        renderNautilusSpecimen(assets.nautilus, { scale: lerp(0.98, 1.18, u), rot: lerp(-0.18, 0.24, u) });
        g.drawImage(specCanvas, 0, 0);

        if (t < 3.467) {
          // Real edge features driving peach-gold & crimson orthogonal circuit traces!
          const feats = detectEdgeFeatures(specCanvas, { gradThresh: 48, minLuma: 36, minDistPx: 112, maxCount: 8, roi: [70, 16, 250, 164] });
          drawOpticalCircuits(g, feats, 'amber', tween(t, 2.800, 0.42, 'power2.out'));
          drawFeatureMesh(g, feats, { k: 2, maxDist: 260, stroke: 'rgba(233, 171, 137, 0.34)', nodeColor: '#f0c896', labelEvery: 2 });
          const prof = extractLumaProfiles(specCanvas);
          drawWaveformScopes(g, prof, { color: 'rgba(233, 171, 137, 0.68)', peakColor: 'rgba(233, 171, 137, 0.20)' });
        } else {
          // Rapid crimson X lock sweep around spiral chambers!
          const blobs = extractCleanBlobs(specCanvas, { minLuma: 34, deltaThresh: 13, maxCount: 24, roi: [68, 16, 252, 164] });
          const p = clamp((t - 3.467) / 0.56, 0, 1);
          drawRedXMatrix(g, blobs, { maxBoxes: Math.round(lerp(8, 24, p)), alpha: 0.56 });
          floatSquare(g, 1525, 225, 50);
        }
      } else {
        // 4.067 - 4.200s (f 61-62): 2-frame razor-sharp SEM Diatom spectral transition flash!
        renderDiatomSpecimen(assets.diatom, { scale: f === 61 ? 1.08 : 1.18, rot: f === 61 ? -0.06 : 0.04 });
        g.drawImage(specCanvas, 0, 0);
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 50, minLuma: 36, minDistPx: 88, maxCount: 24 });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 280, stroke: 'rgba(244, 248, 252, 0.64)', nodeColor: '#ffffff', labelEvery: 3 });
        g.fillStyle = 'rgba(233, 171, 137, 0.14)';
        g.fillRect(0, 0, W, H);
      }
    }

    // =========================================================================
    // ACT II (4.200 - 8.400s, f 63-125): LIVING OPTICS & FROSTED GLASS CHAMBER
    // =========================================================================
    else if (t < 6.200) {
      // 2A: Bioluminescent Jellyfish (centered cleanly!) -> 3D-Tilted Warm Peach-Amber GLSL Contour Morph!
      if (t < 5.200) {
        const u = clamp((t - 4.200) / 1.000, 0, 1);
        renderJellySpecimen(assets.jelly, { cx: W / 2 + lerp(88, 128, u), cy: H / 2 + lerp(36, -24, u), scale: lerp(0.98, 1.10, u), rot: lerp(-0.04, 0.04, u) });
        g.drawImage(specCanvas, 0, 0);
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 42, minLuma: 34, minDistPx: 96, maxCount: 18, roi: [84, 10, 236, 172] });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 260, stroke: 'rgba(233, 171, 137, 0.36)', nodeColor: '#f2dcc4', labelEvery: 0 });
        g.save();
        g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 4;
        nodeGraph(g, feats.slice(0, 12), { seed: 6200 + Math.floor((t - 4.2) * 3.5), showCoords: true, stroke: 'rgba(246, 236, 224, 0.86)' });
        g.restore();
      } else {
        // 5.200 - 6.200s: BRAND-NEW 3D-Tilted Warm Peach-Amber GLSL Topographic Interferogram (centered!)
        const u = clamp((t - 5.200) / 1.000, 0, 1);
        renderContourSpecimen(assets.jelly, {
          palette: 'amber',
          zoom: lerp(0.98, 1.20, u),
          panX: lerp(-0.085, -0.055, u),
          panY: lerp(0.03, -0.04, u),
          time: t * 1.5,
          freq: 345.0,
          disp: 34.0,
          gamma: 0.84,
          tiltX: Math.sin(u * Math.PI) * 0.032,
          tiltY: Math.cos(u * Math.PI) * 0.018,
          cross: 0.14,
        });
        g.drawImage(specCanvas, 0, 0);
        drawContourHud(g, specCanvas, {
          t: t - 5.2,
          topNum: 304 + Math.round(u * 90),
          box: [650, 90, 620, 900],
          hatch: true,
          axisColor: 'rgba(233, 171, 137, 0.65)',
          bracketColor: 'rgba(244, 204, 172, 0.88)',
          waveColor: 'rgba(233, 171, 137, 0.78)',
          arcColor: 'rgba(233, 171, 137, 0.32)',
          maxBadges: 11,
        });
      }
    }
    else if (t < 8.400) {
      // 2B: Macro Human Iris inside Frosted 3D Optical Chamber (Amber -> Mint Flash -> Deep Ruby Lenses!)
      const localT = t - 6.200;
      const sc = lerp(0.98, 1.16, clamp(localT / 2.20, 0, 1));
      const rot = lerp(-0.04, 0.06, clamp(localT / 2.20, 0, 1));

      if (t < 6.933) {
        // Warm golden-amber iris inside asymmetric frosted chamber + orthogonal circuits
        renderIrisSpecimen(assets.iris, { scale: sc, rot, mode: 'amber' });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: false, beamColor: [233, 171, 137], beamIntensity: 0.90, yawShift: lerp(-22, 16, clamp(localT / 0.733, 0, 1)) });
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 44, minLuma: 34, minDistPx: 110, maxCount: 8 });
        drawOpticalCircuits(g, feats, 'amber', tween(t, 6.200, 0.42, 'power2.out'));
      } else if (t < 7.333) {
        // 6.933s (f 104): 1-frame spectral mint flash -> Electric Emerald Iris Inversion!
        const flashFrame = f === 104;
        renderIrisSpecimen(assets.iris, { scale: sc * 1.03, rot: rot + 0.06, mode: 'emerald', brightBoost: flashFrame ? 1.38 : 1.10 });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: false, beamColor: [96, 228, 168], beamIntensity: 1.08, yawShift: 30 });
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 42, minLuma: 34, minDistPx: 110, maxCount: 7 });
        drawOpticalCircuits(g, feats, 'emerald', 1.0);
        if (flashFrame) {
          g.fillStyle = 'rgba(185, 255, 222, 0.25)';
          g.fillRect(0, 0, W, H);
        }
      } else {
        // 7.333 - 8.400s: Symmetric frosted glass chamber + 3-stage Translucent Deep-Ruby reticleLens slams!
        renderIrisSpecimen(assets.iris, { scale: sc, rot, mode: 'amber' });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: true, beamColor: [222, 164, 148], beamIntensity: 0.86 });

        if (t < 7.667) {
          const pop = tween(t, 7.333, 0.14, 'power2.out');
          reticleLens(g, 960, 540, Math.max(18, 146 * pop), { corePos: [960, 540], bright: 0.96 });
          reticleLens(g, 790, 445, Math.max(14, 78 * pop), { corePos: [960, 540], bright: 0.88 });
          reticleLens(g, 1130, 625, Math.max(14, 66 * pop), { corePos: [960, 540], bright: 0.88 });
          iceDot(g, 960 + 146 * pop * 0.76, 540 - 146 * pop * 0.62, 6.5);
          iceDot(g, 790 - 52, 445 + 48, 6.0);
        } else if (t < 7.933) {
          for (const [lx, ly, lr] of [[842, 488, 168], [1088, 568, 152], [968, 392, 92], [892, 668, 76]]) {
            reticleLens(g, lx, ly, lr, { corePos: [960, 540], bright: 0.95 , srcCanvas: specCanvas, zoom: 1.42});
            iceDot(g, lx - lr * 0.65, ly + lr * 0.55, 6.0);
          }
        } else {
          const uE = clamp((t - 7.933) / 0.467, 0, 1);
          reticleLens(g, lerp(828, 868, uE), lerp(506, 520, uE), lerp(218, 260, uE), { corePos: [960, 540], bright: 0.98 });
          reticleLens(g, lerp(1112, 1068, uE), lerp(574, 560, uE), lerp(182, 216, uE), { corePos: [960, 540], bright: 0.92 });
          iceDot(g, 642, 430, 7.0);
          iceDot(g, 1265, 648, 7.0);
          iceDot(g, 960, 314, 6.0);
          floatSquare(g, 286, 214, 54);
          floatSquare(g, 1582, 796, 54);
        }
      }
    }

    // =========================================================================
    // ACT III (8.400 - 12.400s, f 126-185): SCULPTURAL CONSCIOUSNESS & 3D INTERFEROMETRY
    // =========================================================================
    else if (t < 10.600) {
      // 3A: Classical Marble Bust in Upgraded 3D-Tilted Sage-Emerald GLSL CRT!
      const u = tween(t, 8.400, 2.200, 'power2.out');
      const surge = t >= 9.600 && t < 9.800; // 3-frame high-freq cross-contour surge on 9.60s zap!
      renderContourSpecimen(assets.bust, {
        palette: 'emerald',
        zoom: lerp(0.90, 1.20, u),
        panX: Math.sin(u * Math.PI) * 0.015,
        panY: lerp(0.08, 0.02, u),
        time: t * 1.5,
        freq: surge ? 510.0 : 355.0,
        disp: surge ? 44.0 : 34.0,
        gamma: 0.87,
        tiltX: Math.sin((t - 8.4) * 1.45) * 0.032,
        tiltY: Math.cos((t - 8.4) * 1.15) * 0.016,
        cross: surge ? 0.56 : 0.0,
      });
      g.drawImage(specCanvas, 0, 0);

      const pad = Math.round(lerp(0, 42, u));
      drawContourHud(g, specCanvas, {
        t: t - 8.4,
        topNum: 516 + Math.round((t - 8.4) * 68),
        box: [604 + pad, 122 + Math.round(pad * 0.55), 712 - pad * 2, 834 - Math.round(pad * 1.1)],
        hatch: true,
        maxBadges: 13,
      });
    }
    else if (t < 12.400) {
      // 3B: Classical Marble Head #2 (Hélène) -> Deep Ruby-Crimson 3D Contour Drop -> BufferTear!
      if (t < 11.400) {
        const u = clamp((t - 10.600) / 0.800, 0, 1);
        renderHead2Specimen(assets.head2, { scale: lerp(0.98, 1.12, u), cy: H / 2 + lerp(18, 2, u) });
        g.drawImage(specCanvas, 0, 0);
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 50, minLuma: 38, minDistPx: 72, maxCount: 24, roi: [84, 10, 236, 170] });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 240, stroke: 'rgba(232, 238, 244, 0.42)', nodeColor: '#eef2f6', labelEvery: 4 });
        blobTrack(g, feats.slice(0, 16).map(([px, py]) => [px, py, 48, 48]), { viewportBox: [560, 140, 800, 790], bottomBracket: true });
      } else if (t < 12.267) {
        // 11.400s SHOWSTOPPER: High-Voltage DEEP RUBY-CRIMSON 3D-Tilted GLSL Topographic Interferogram!
        const u = clamp((t - 11.400) / 0.867, 0, 1);
        renderContourSpecimen(assets.head2, {
          palette: 'ruby',
          zoom: lerp(0.96, 1.22, u),
          panX: 0.0,
          panY: lerp(0.05, 0.0, u),
          time: t * 1.9,
          freq: 365.0,
          disp: 38.0,
          gamma: 0.84,
          tiltX: Math.cos(u * Math.PI) * 0.036,
          tiltY: Math.sin(u * Math.PI) * 0.020,
          cross: 0.24,
        });
        g.drawImage(specCanvas, 0, 0);
        drawContourHud(g, specCanvas, {
          t: t - 11.4,
          topNum: 740 + Math.round(u * 120),
          box: [615, 118, 690, 844],
          hatch: true,
          axisColor: 'rgba(232, 82, 118, 0.78)',
          bracketColor: 'rgba(255, 184, 202, 0.90)',
          waveColor: 'rgba(228, 66, 104, 0.82)',
          arcColor: 'rgba(224, 72, 110, 0.36)',
          maxBadges: 12,
        });
      } else {
        // 12.267 - 12.400s (f 184-185): 2-frame violent bufferTear ripping open the ruby contour face!
        renderContourSpecimen(assets.head2, { palette: 'ruby', zoom: 1.24, panY: 0.0, time: t * 2.1, freq: 380, disp: 40, tiltX: -0.03, cross: 0.3 });
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.drawImage(specCanvas, 0, 0);
        const alt = f % 2 === 0;
        bufferTear(g, tearCanvas, {
          centerBands: alt ? [[220, 385], [650, 825]] : [[175, 330], [705, 875]],
          stripX: alt ? 1320 : 420,
          stripW: 162,
          stripBands: alt ? [[385, 540], [565, 695]] : [[330, 490], [540, 680]],
          labels: alt ? [[1334, 468, '68x34'], [1334, 636, '31x22']] : [[434, 416, '58x38'], [434, 612, '24x18']],
        });
      }
    }

    // =========================================================================
    // ACT IV (12.400 - 17.000s, f 186-254): COSMIC SCALE & HYPER-SYNC SINGULARITY
    // =========================================================================
    else if (t < 14.000) {
      // 4A: NASA SDO Solar CME Outburst + Emerald Eclipse Flip + Triple Ruby Lens Slam!
      if (t < 13.133) {
        const u = clamp((t - 12.400) / 0.733, 0, 1);
        renderSolarSpecimen(assets.cme, { scale: lerp(1.06, 1.24, u), rot: lerp(-0.04, 0.04, u), mode: 'amber', fitHeight: 1080 });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: false, beamColor: [236, 174, 136], beamIntensity: 0.94, yawShift: lerp(-24, 18, u) });
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 44, minLuma: 40, minDistPx: 118, maxCount: 8 });
        drawOpticalCircuits(g, feats, 'amber', tween(t, 12.400, 0.36, 'power2.out'));
        const prof = extractLumaProfiles(specCanvas);
        drawWaveformScopes(g, prof, { color: 'rgba(233, 171, 137, 0.76)', peakColor: 'rgba(233, 171, 137, 0.22)' });
      } else if (t < 13.533) {
        const flashFrame = f === 197;
        const u = clamp((t - 13.133) / 0.400, 0, 1);
        renderSolarSpecimen(assets.cme, { scale: lerp(1.16, 1.32, u), rot: lerp(0.18, 0.34, u), mode: 'emerald', brightBoost: flashFrame ? 1.40 : 1.16, fitHeight: 1120 });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: false, beamColor: [98, 232, 170], beamIntensity: 1.14, yawShift: 34 });
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 42, minLuma: 38, minDistPx: 110, maxCount: 7 });
        drawOpticalCircuits(g, feats, 'emerald', 1.0);
        if (flashFrame) { g.fillStyle = 'rgba(185, 255, 222, 0.26)'; g.fillRect(0, 0, W, H); }
      } else {
        // Triple ruby lens slams on 13.533, 13.667, 13.800s!
        const u = clamp((t - 13.533) / 0.467, 0, 1);
        renderSolarSpecimen(assets.cme, { scale: lerp(1.20, 1.32, u), rot: 0.05, mode: 'amber', fitHeight: 1080 });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: true, beamColor: [228, 160, 146], beamIntensity: 0.90 });

        reticleLens(g, 835, 515, 215, { corePos: [960, 540], bright: 0.96 , srcCanvas: specCanvas, zoom: 1.42});
        iceDot(g, 650, 445, 7.0);
        if (t >= 13.667) {
          reticleLens(g, 1085, 565, 195, { corePos: [960, 540], bright: 0.94 , srcCanvas: specCanvas, zoom: 1.42});
          iceDot(g, 1260, 645, 7.0);
        }
        if (t >= 13.800) {
          reticleLens(g, 960, 395, 138, { corePos: [960, 540], bright: 0.98 , srcCanvas: specCanvas, zoom: 1.42});
          iceDot(g, 960, 272, 6.5);
          floatSquare(g, 286, 214, 52);
          floatSquare(g, 1582, 796, 52);
        }
      }
    }
    else if (t < 15.400) {
      // 4B: JWST Southern Ring Nebula (constellation graph) -> Hubble Crab Nebula (High-Gain Emerald 3D CRT!)
      if (t < 14.733) {
        const u = clamp((t - 14.000) / 0.733, 0, 1);
        renderNebulaSpecimen(assets.jwst, { scale: lerp(0.98, 1.16, u), rot: lerp(-0.06, 0.06, u), fitHeight: 1020 });
        g.drawImage(specCanvas, 0, 0);
        const pts = sampleBrightCoords(specCanvas, { thresh: 56, stepPx: 5, maxCount: 145, roi: [68, 14, 252, 166] });
        drawRealCoordCloud(g, pts, { drawBounds: true, boxLabel: 'NGC 3132', seed: 9400 + f, color: 'rgba(244, 236, 224, 0.92)' });
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 44, minLuma: 46, minDistPx: 118, maxCount: 14, roi: [74, 16, 246, 164] });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 280, stroke: 'rgba(233, 171, 137, 0.44)', nodeColor: '#f8e6d2', labelEvery: 0 });
        nodeGraph(g, feats.slice(0, 10), { seed: 8800 + Math.floor((t - 14.0) * 4), showCoords: false, stroke: 'rgba(248, 250, 252, 0.85)' });
      } else {
        const u = clamp((t - 14.733) / 0.667, 0, 1);
        renderContourSpecimen(assets.crab, {
          palette: 'emerald',
          zoom: lerp(1.02, 1.24, u),
          panX: lerp(-0.02, 0.02, u),
          panY: lerp(0.02, -0.02, u),
          time: t * 2.1,
          freq: 340.0,
          disp: 36.0,
          gamma: 0.80,
          tiltX: Math.sin(u * Math.PI) * 0.036,
          tiltY: -0.015,
          cross: 0.16,
        });
        g.drawImage(specCanvas, 0, 0);
        drawContourHud(g, specCanvas, {
          t: t - 14.733,
          topNum: 1054 + Math.round(u * 140),
          box: [460, 130, 1000, 820],
          hatch: false,
          maxBadges: 15,
        });
      }
    }
    else if (t < 17.000) {
      // 4C: 15.400 - 17.000s (f 231-254) — HYPER-SYNC 2-FRAME STROBE SINGULARITY ACROSS ALL SCALES!!
      const stIdx = Math.floor((f - 231) / 2); // 0..11 (each 2 frames = 0.133s locked to percussion hits!)
      if (stIdx === 0) {
        // Silicon Die + dense crimson X barrage
        renderDieSpecimen(f % 2 === 0 ? -0.26 : 0.16, -0.04, 1.24, -1.8, 0.22);
        g.drawImage(specCanvas, 0, 0);
        drawRedXMatrix(g, extractCleanBlobs(specCanvas, { minLuma: 34, deltaThresh: 14, maxCount: 26 }), { maxBoxes: 26, alpha: 0.60 });
      } else if (stIdx === 1) {
        // SEM Pollen + white '+' crosshair grid
        renderPollenSpecimen(assets.pollen, { scale: 1.34, rot: 0.84, contrast: 1.22, brightness: 1.18 });
        g.drawImage(specCanvas, 0, 0);
        const pts = detectEdgeFeatures(specCanvas, { gradThresh: 56, minLuma: 32, minDistPx: 62, maxCount: 28 });
        blobTrack(g, pts.map(([px, py]) => [px, py, 50, 50]), { viewportBox: [340, 180, 1240, 680], bottomBracket: true });
      } else if (stIdx === 2) {
        // Jellyfish in blazing Warm Peach-Amber 3D CRT (centered!)
        renderContourSpecimen(assets.jelly, { palette: 'amber', zoom: 1.26, panX: -0.065, panY: -0.04, time: t * 2.5, freq: 385, disp: 40, tiltX: 0.04, cross: 0.25 });
        g.drawImage(specCanvas, 0, 0);
        drawContourHud(g, specCanvas, { t, topNum: 901, box: [620, 90, 680, 900], hatch: false, axisColor: 'rgba(233,171,137,0.82)', bracketColor: '#f6d4b8', waveColor: 'rgba(233,171,137,0.85)', maxBadges: 10 });
      } else if (stIdx === 3) {
        // 15.800s (f 237-238): Violent 2-frame bufferTear Glitch on Macro Iris + Ruby Lens!
        renderIrisSpecimen(assets.iris, { scale: 1.26, rot: 0.05 });
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.drawImage(specCanvas, 0, 0);
        reticleLens(tg, 960, 540, 156, { corePos: [960, 540], bright: 0.98 , srcCanvas: specCanvas, zoom: 1.42});
        const alt = f % 2 === 0;
        bufferTear(g, tearCanvas, {
          centerBands: alt ? [[230, 395], [635, 815]] : [[185, 335], [700, 870]],
          stripX: alt ? 1332 : 406,
          stripW: 162,
          stripBands: alt ? [[395, 545], [570, 695]] : [[335, 495], [535, 680]],
          labels: alt ? [[1346, 472, '58x32'], [1346, 638, '29x18']] : [[418, 420, '64x36'], [418, 610, '21x15']],
        });
      } else if (stIdx === 4) {
        // SEM Diatom + crisp white triangulation web + crimson X
        renderDiatomSpecimen(assets.diatom, { scale: 1.22, rot: 0.22 });
        g.drawImage(specCanvas, 0, 0);
        const feats = detectEdgeFeatures(specCanvas, { gradThresh: 48, minLuma: 34, minDistPx: 82, maxCount: 24 });
        drawFeatureMesh(g, feats, { k: 3, maxDist: 280, stroke: 'rgba(240, 246, 252, 0.54)', labelEvery: 3 });
        drawRedXMatrix(g, extractCleanBlobs(specCanvas, { minLuma: 40, deltaThresh: 15, maxCount: 14 }), { maxBoxes: 14, alpha: 0.56 });
      } else if (stIdx === 5) {
        // Classical Marble Head #2 in Blazing Ruby-Crimson 3D CRT!
        renderContourSpecimen(assets.head2, { palette: 'ruby', zoom: 1.28, panY: 0.0, time: t * 2.6, freq: 420, disp: 42, tiltX: -0.04, cross: 0.38 });
        g.drawImage(specCanvas, 0, 0);
        drawContourHud(g, specCanvas, { t, topNum: 964, box: [590, 110, 740, 860], hatch: false, axisColor: 'rgba(235,76,118,0.85)', bracketColor: '#ffc0d0', waveColor: 'rgba(235,76,118,0.88)', maxBadges: 12 });
      } else if (stIdx === 6) {
        // Nautilus Fibonacci Spiral + crimson X + gold circuits
        renderNautilusSpecimen(assets.nautilus, { scale: 1.26, rot: 0.42 });
        g.drawImage(specCanvas, 0, 0);
        drawOpticalCircuits(g, detectEdgeFeatures(specCanvas, { gradThresh: 46, minLuma: 34, minDistPx: 105, maxCount: 7 }), 'amber', 1.0);
        drawRedXMatrix(g, extractCleanBlobs(specCanvas, { minLuma: 36, deltaThresh: 14, maxCount: 18 }), { maxBoxes: 18, alpha: 0.58 });
      } else if (stIdx === 7) {
        // JWST Southern Ring Nebula + dense white coordinate cloud storm!
        renderNebulaSpecimen(assets.jwst, { scale: 1.26, rot: 0.14, fitHeight: 1020 });
        g.drawImage(specCanvas, 0, 0);
        const pts = sampleBrightCoords(specCanvas, { thresh: 48, stepPx: 4, maxCount: 210, roi: [56, 12, 264, 168] });
        drawRealCoordCloud(g, pts, { drawBounds: true, boxLabel: `${pts.length} SRC`, seed: 9900 + f });
      } else if (stIdx === 8) {
        // NASA SDO Solar CME + 2 giant overlapping Ruby lenses!
        renderSolarSpecimen(assets.cme, { scale: 1.32, rot: -0.05, mode: 'amber', fitHeight: 1080 });
        g.drawImage(specCanvas, 0, 0);
        frostedChamber(g, { symmetric: true, beamColor: [232, 162, 146], beamIntensity: 0.96 });
        reticleLens(g, 852, 514, 248, { corePos: [960, 540], bright: 0.99 , srcCanvas: specCanvas, zoom: 1.42});
        reticleLens(g, 1082, 566, 212, { corePos: [960, 540], bright: 0.94 , srcCanvas: specCanvas, zoom: 1.42});
        iceDot(g, 640, 428, 7.5); iceDot(g, 1272, 650, 7.5);
      } else {
        // f 249-254 (16.600 - 17.000s): Final 6-frame voltage climax — NASA ISS Orbital Aurora in High-Gain Emerald 3D CRT!
        const u = clamp((t - 16.600) / 0.400, 0, 1);
        renderContourSpecimen(assets.aurora, {
          palette: 'emerald',
          zoom: lerp(1.08, 1.38, u),
          panX: lerp(-0.02, 0.03, u),
          panY: lerp(0.02, -0.03, u),
          time: t * 3.0,
          freq: lerp(325, 480, u),
          disp: lerp(34, 48, u),
          gamma: 0.76,
          tiltX: lerp(-0.02, 0.045, u),
          tiltY: 0.015,
          cross: lerp(0.05, 0.62, u),
        });
        g.drawImage(specCanvas, 0, 0);
        const jitter = Math.round((f % 2 === 0 ? -1 : 1) * lerp(28, 6, u));
        drawContourHud(g, specCanvas, {
          t, topNum: 900 + Math.round(u * 99), box: [380, 145, 1160, 790],
          hatch: false, maxBadges: 16, jitterX: jitter,
        });
        const prof = extractLumaProfiles(specCanvas);
        drawWaveformScopes(g, prof, { color: 'rgba(116, 236, 184, 0.84)', peakColor: 'rgba(116, 236, 184, 0.24)', showBottom: true, showRight: false });
      }
    }

    // =========================================================================
    // ACT V (17.000 - 20.000s, f 255-299): ZERO-POINT SILENCE & MONUMENTAL REVEAL
    // =========================================================================
    else {
      // 17.000 - 17.400s (f 255-260): Exact 0.400s total silence & darkroom vacuum breath!
      const horizonAlpha = t < 17.400
        ? lerp(0.0, 0.14, clamp((t - 17.18) / 0.22, 0, 1))
        : lerp(0.84, 1.0, tween(t, 17.400, 0.55, 'power2.out'));

      if (horizonAlpha > 0.01) {
        const uH = clamp((t - 17.000) / 3.000, 0, 1);
        // Symmetrically leveled NASA ISS curved sunrise horizon gliding serenely upward
        drawCenteredImage(g, assets.horizon, {
          cx: W / 2,
          cy: lerp(845, 782, uH),
          scale: lerp(1.22, 1.30, uH),
          fitHeight: 1080,
          rot: -0.22,
          alpha: horizonAlpha,
          filter: 'contrast(1.18) saturate(1.12) brightness(0.86)',
        });

        // Seamless full-width obsidian top fade
        const topFade = g.createLinearGradient(0, 0, 0, 765);
        topFade.addColorStop(0.0, 'rgba(6, 7, 6, 1.0)');
        topFade.addColorStop(0.55, 'rgba(6, 7, 6, 0.96)');
        topFade.addColorStop(0.82, 'rgba(6, 7, 6, 0.40)');
        topFade.addColorStop(1.0, 'rgba(6, 7, 6, 0.0)');
        g.fillStyle = topFade;
        g.fillRect(0, 0, W, 765);

        // Warm peach-amber + subtle sage-emerald atmospheric rim bloom swelling on chime 2 (18.600s)!
        const chime2 = tween(t, 18.600, 0.65, 'power2.out');
        g.save();
        g.globalCompositeOperation = 'lighter';
        const rim = g.createRadialGradient(W / 2, 795, 24, W / 2, 795, 780);
        rim.addColorStop(0.0, `rgba(233, 171, 137, ${(0.08 + 0.12 * chime2) * horizonAlpha})`);
        rim.addColorStop(0.46, `rgba(84, 152, 119, ${(0.03 + 0.05 * chime2) * horizonAlpha})`);
        rim.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        g.fillStyle = rim;
        g.fillRect(0, 0, W, H);
        g.restore();

        // Soft edge vignette framing the planetary arch into #060706
        const botVig = g.createRadialGradient(W / 2, H * 0.68, 490, W / 2, H * 0.56, 1200);
        botVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        botVig.addColorStop(1, 'rgba(6, 7, 6, 0.92)');
        g.fillStyle = botVig;
        g.fillRect(0, 0, W, H);
      }

      // Minimalist gallery main-title reveal (strictly after 17.400s silence vacuum, zero brand baggage!)
      if (t >= 17.400) {
        const u1 = tween(t, 17.400, 0.46, 'power2.out');
        const u2 = tween(t, 18.600, 0.55, 'power2.out');

        const titleAlpha = lerp(0.0, 0.88, u1) + 0.12 * u2;
        const titleY = lerp(396, 382, u1);
        const tracking = lerp(24, 17, u1);

        // Wide-tracked architectural title: "TELEMETRY"
        g.save();
        g.globalAlpha = titleAlpha;
        g.font = `300 66px ${TYPE.display}`;
        g.fillStyle = '#f6f4f0';
        g.textBaseline = 'middle';
        const chars = 'TELEMETRY'.split('');
        let totalW = 0;
        const widths = chars.map(ch => g.measureText(ch).width);
        for (let i = 0; i < widths.length; i++) totalW += widths[i] + (i < widths.length - 1 ? tracking : 0);
        let cx = W / 2 - totalW / 2;
        for (let i = 0; i < chars.length; i++) {
          g.fillText(chars[i], cx, titleY);
          cx += widths[i] + tracking;
        }
        g.restore();

        // Hairline peach-amber horizon rule expanding smoothly from center
        const ruleW = lerp(0, 296, tween(t, 17.46, 0.52, 'power2.out'));
        g.save();
        g.globalAlpha = titleAlpha * 0.72;
        g.strokeStyle = PALETTE.ink;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(W / 2 - ruleW / 2, titleY + 50);
        g.lineTo(W / 2 + ruleW / 2, titleY + 50);
        g.stroke();
        // Micro center diamond tick
        g.fillStyle = PALETTE.ink;
        g.fillRect(W / 2 - 2.5, titleY + 47.5, 5, 5);
        g.restore();

        // Scale-ascent monospace caption cleanly below rule
        const subAlpha = lerp(0.0, 0.86, tween(t, 17.52, 0.48, 'power2.out'));
        g.save();
        g.globalAlpha = subAlpha;
        g.font = `400 17px ${TYPE.mono}`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#ddd8d0';
        g.fillText('SPECIMEN   //   10⁻⁶ m   →   10¹⁷ m', W / 2, titleY + 84);
        g.restore();
      }
    }
  },
  finish: (g, t, src) => {
    const f = Math.round(t * 15);
    // Subtle optical bloom on luminous glass-chamber, ruby-CRT, cosmic, and horizon finale moments
    if ((t >= 6.200 && t < 8.400) || (t >= 11.400 && t < 14.733) || t >= 17.400) {
      bloom(g, src, t >= 17.400 ? 0.22 : 0.20, { threshold: 2.35, radius: 6 });
    }
    // Calibrated darkroom film grain (completely off during the pure obsidian silence vacuum!)
    if (t < 17.000 || t >= 17.400) {
      grain(g, TEXTURE.grain * 0.72, f, { moving: true, ground: PALETTE.ground });
    }
  },
});
