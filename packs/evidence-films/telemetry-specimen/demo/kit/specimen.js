// Reusable darkroom 3D specimen materials, optical chambers, and depth-contour shaders.
import { THREE } from './three.js';
import { rng } from './core.js';
import { PALETTE, TEXTURE } from './tokens.js';

let _mistCanvas = null;
function getMistCanvas() {
  if (_mistCanvas) return _mistCanvas;
  const c = document.createElement('canvas');
  c.width = 480; c.height = 270;
  const ng = c.getContext('2d');
  const img = ng.createImageData(480, 270);
  const rand = rng(9941);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rand() * 255);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = Math.min(255, v + 12); img.data[i + 3] = 28;
  }
  ng.putImageData(img, 0, 0);
  _mistCanvas = c;
  return c;
}

export function darkroomBackdrop(g, { spotlight = 0.0, floorGlow = 0.0, vignette = TEXTURE.vignette, w = 1920, h = 1080 } = {}) {
  g.fillStyle = PALETTE.ground;
  g.fillRect(0, 0, w, h);
  if (spotlight > 0.01) {
    const k = spotlight;
    const sweep = g.createRadialGradient(w * 0.5, h * 0.58, 95, w * 0.5, h * 0.55, 860);
    sweep.addColorStop(0, `rgba(148, 150, 150, ${k})`);
    sweep.addColorStop(0.45, `rgba(90, 92, 92, ${k})`);
    sweep.addColorStop(0.74, `rgba(30, 32, 32, ${k})`);
    sweep.addColorStop(1, 'rgba(6, 7, 6, 0)');
    g.fillStyle = sweep;
    g.fillRect(0, 0, w, h);
  }
  if (floorGlow > 0.01) {
    const fl = g.createRadialGradient(w * 0.5, h * 0.96, 70, w * 0.5, h * 0.96, 680);
    fl.addColorStop(0, `rgba(145, 148, 148, ${0.55 * floorGlow})`);
    fl.addColorStop(0.55, `rgba(78, 80, 80, ${0.22 * floorGlow})`);
    fl.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = fl;
    g.fillRect(0, h * 0.58, w, h * 0.42);
  }
  if (vignette > 0.01 && spotlight > 0.01) {
    const vig = g.createRadialGradient(w * 0.5, h * 0.54, 440, w * 0.5, h * 0.52, 990);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(0.66, `rgba(0, 0, 0, ${0.22 * vignette})`);
    vig.addColorStop(0.87, `rgba(0, 0, 0, ${0.84 * vignette})`);
    vig.addColorStop(1, 'rgba(6, 7, 6, 0.99)');
    g.fillStyle = vig;
    g.fillRect(0, 0, w, h);
  }
}

export function applyOvalVignette(g, strength = TEXTURE.vignette, w = 1920, h = 1080) {
  const vig = g.createRadialGradient(w * 0.5, h * 0.55, 450, w * 0.5, h * 0.52, 995);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(0.66, `rgba(0, 0, 0, ${0.20 * strength})`);
  vig.addColorStop(0.87, `rgba(0, 0, 0, ${0.82 * strength})`);
  vig.addColorStop(1, 'rgba(6, 7, 6, 0.98)');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
}

export function frostedChamber(g, { symmetric = false, beamColor = [185, 198, 212], beamIntensity = 0.85, yawShift = 0 } = {}) {
  g.save();
  const s = yawShift;
  const back = symmetric
    ? [[612, 192], [1308, 192], [1308, 882], [612, 882]]
    : [[548 + s, 185], [1226 + s, 204], [1220 + s, 882], [548 + s, 892]];
  const front = symmetric
    ? [[466, 52], [1454, 52], [1454, 1028], [466, 1028]]
    : [[546, 36], [1518, 78], [1504, 1006], [568, 1044]];

  const outer = new Path2D();
  outer.moveTo(front[0][0], front[0][1]);
  outer.lineTo(front[1][0], front[1][1]);
  outer.lineTo(front[2][0], front[2][1]);
  outer.lineTo(front[3][0], front[3][1]);
  outer.closePath();

  g.save();
  g.clip(outer);
  const bg = g.createRadialGradient(960, 540, 85, 960, 540, 550);
  bg.addColorStop(0, `rgba(${beamColor[0]}, ${beamColor[1]}, ${beamColor[2]}, ${0.22 * beamIntensity})`);
  bg.addColorStop(0.5, `rgba(${Math.round(beamColor[0] * 0.45)}, ${Math.round(beamColor[1] * 0.48)}, ${Math.round(beamColor[2] * 0.56)}, ${0.09 * beamIntensity})`);
  bg.addColorStop(1, 'rgba(6, 7, 8, 0.14)');
  g.fillStyle = bg;
  g.fillRect(420, 0, 1140, 1080);

  // Feathery soft Gaussian-like volumetric mist beams
  const rays = [[-176, 0.22], [-134, 0.16], [-90, 0.12], [-40, 0.14], [-4, 0.20], [38, 0.16], [92, 0.14], [138, 0.16]];
  g.globalCompositeOperation = 'lighter';
  for (const [deg, alpha] of rays) {
    g.save();
    g.translate(960, 540);
    g.rotate(deg * Math.PI / 180);
    g.scale(1.0, 0.24);
    const rg = g.createRadialGradient(260, 0, 18, 260, 0, 420);
    rg.addColorStop(0, `rgba(${beamColor[0]}, ${beamColor[1]}, ${beamColor[2]}, ${alpha * beamIntensity})`);
    rg.addColorStop(0.45, `rgba(${beamColor[0]}, ${beamColor[1]}, ${beamColor[2]}, ${alpha * 0.34 * beamIntensity})`);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(260, 0, 420, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.22 * beamIntensity;
  g.drawImage(getMistCanvas(), 0, 0, 1920, 1080);
  g.globalAlpha = 1;
  g.restore();

  const edges = [
    [back[0], back[1], 0.22], [back[1], back[2], 0.18], [back[2], back[3], 0.16], [back[3], back[0], 0.22],
    [front[0], front[1], 0.08], [front[1], front[2], 0.10], [front[2], front[3], 0.12], [front[3], front[0], 0.18],
    [back[0], front[0], 0.16], [back[1], front[1], 0.16], [back[2], front[2], 0.12], [back[3], front[3], 0.16],
  ];
  for (const [p0, p1, wA] of edges) {
    const a = wA * (0.45 + 0.55 * beamIntensity);
    g.strokeStyle = `rgba(120, 138, 158, ${a * 0.42})`;
    g.lineWidth = 8;
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
    g.strokeStyle = `rgba(175, 192, 210, ${a})`;
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
  }
  g.restore();
}

export function chromeReliefMaterial({ seed = 1047, emissiveIntensity = 0.44, repeat = 2 } = {}) {
  const S = 1024;
  const colCv = document.createElement('canvas');
  colCv.width = colCv.height = S;
  const c = colCv.getContext('2d');
  const bmpCv = document.createElement('canvas');
  bmpCv.width = bmpCv.height = S;
  const b = bmpCv.getContext('2d');

  c.fillStyle = '#090a0c'; c.fillRect(0, 0, S, S);
  b.fillStyle = '#181818'; b.fillRect(0, 0, S, S);

  const rand = rng(seed);
  // Crisp high-res machined micro-circuits, fine parallel combs & milled precision ridges
  for (let i = 0; i < 240; i++) {
    const x0 = rand() * S, y0 = rand() * S;
    const len = 45 + rand() * 210;
    const horiz = rand() > 0.32;
    const w = rand() > 0.72 ? 2.6 : 1.5;
    const col = rand() > 0.28 ? '#e2e7ed' : '#858c94';
    for (const [ctx, st, lw] of [[c, col, w], [b, '#f4f4f4', w + 0.8]]) {
      ctx.strokeStyle = st; ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      if (horiz) {
        ctx.lineTo(x0 + len, y0);
        ctx.lineTo(x0 + len + 26, y0 + (rand() > 0.5 ? 26 : -26));
        ctx.lineTo(x0 + len + 75, y0 + (rand() > 0.5 ? 26 : -26));
      } else {
        ctx.lineTo(x0, y0 + len);
      }
      ctx.stroke();
    }
  }
  // Fine parallel machined micro-comb strips (signature metallic specular ridges)
  for (let g = 0; g < 18; g++) {
    const gx = rand() * S, gy = rand() * S, gw = 70 + rand() * 140;
    for (let k = 0; k < 8; k++) {
      c.strokeStyle = '#eef3f8'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(gx, gy + k * 6); c.lineTo(gx + gw, gy + k * 6); c.stroke();
      b.strokeStyle = '#ffffff'; b.lineWidth = 2.0;
      b.beginPath(); b.moveTo(gx, gy + k * 6); b.lineTo(gx + gw, gy + k * 6); b.stroke();
    }
  }
  // Micro precision vias
  for (let i = 0; i < 110; i++) {
    const vx = rand() * S, vy = rand() * S, r = 3 + rand() * 4.5;
    c.beginPath(); c.arc(vx, vy, r, 0, Math.PI * 2); c.strokeStyle = '#f0f4f8'; c.lineWidth = 1.8; c.stroke();
    b.beginPath(); b.arc(vx, vy, r, 0, Math.PI * 2); b.fillStyle = '#ffffff'; b.fill();
  }

  const colTex = new THREE.CanvasTexture(colCv);
  colTex.colorSpace = THREE.SRGBColorSpace;
  colTex.wrapS = colTex.wrapT = THREE.RepeatWrapping;
  colTex.repeat.set(repeat, repeat);
  colTex.anisotropy = 8;
  const bmpTex = new THREE.CanvasTexture(bmpCv);
  bmpTex.wrapS = bmpTex.wrapT = THREE.RepeatWrapping;
  bmpTex.repeat.set(repeat, repeat);
  bmpTex.anisotropy = 8;

  return new THREE.MeshStandardMaterial({
    map: colTex,
    bumpMap: bmpTex,
    bumpScale: 0.045,
    metalness: 0.84,
    roughness: 0.24,
    emissive: new THREE.Color('#d2d8de'),
    emissiveMap: colTex,
    emissiveIntensity,
  });
}

const MARBLE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MARBLE_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vLocalPos;
  uniform float uScale;
  uniform float uTint;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    mat3 rot = mat3(0.8, 0.6, 0.0, -0.6, 0.8, 0.0, 0.0, 0.0, 1.0);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.05 + vec3(1.7, 9.2, 4.3);
      a *= 0.5;
    }
    return v;
  }
  void main() {
    vec3 N = normalize(vNormal);
    vec3 P = vLocalPos * uScale;
    vec3 q = vec3(fbm(P), fbm(P + vec3(5.2, 1.3, 2.8)), fbm(P + vec3(2.1, 6.7, 1.4)));
    vec3 r = vec3(fbm(P + 2.4 * q + vec3(1.7, 9.2, 0.8)), fbm(P + 2.4 * q + vec3(8.3, 2.8, 3.1)), fbm(P + 2.4 * q + vec3(4.1, 3.3, 7.2)));
    float f = fbm(P + 2.0 * r);
    float vein = smoothstep(0.42, 0.66, f);
    float fineVein = pow(1.0 - abs(sin((P.x * 2.4 + r.x * 5.2 + q.y * 3.1) * 3.14159)), 6.0);
    float albedo = mix(0.22, 0.82, vein) + fineVein * 0.25;

    vec3 L1 = normalize(vec3(-0.18, 0.78, 0.60));
    vec3 L2 = normalize(vec3(0.45, -0.35, 0.55));
    float diff = max(dot(N, L1), 0.0) * 0.82 + max(dot(N, L2), 0.0) * 0.22;
    float ndotv = max(dot(N, vec3(0.0, 0.0, 1.0)), 0.0);
    float rim = pow(1.0 - ndotv, 2.3);
    float col = clamp(albedo * (0.24 + diff) + rim * 0.14, 0.02, 0.88);
    gl_FragColor = vec4(col * (1.0 - 0.02 * uTint), col, col * (1.0 + 0.02 * uTint), 1.0);
  }
`;

export function marbleMaterial({ scale = 1.9, tint = 0.0 } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: MARBLE_VERT,
    fragmentShader: MARBLE_FRAG,
    uniforms: { uScale: { value: scale }, uTint: { value: tint } },
  });
}

// Reusable Depth-Displaced Topographic Interferogram Pass for any custom GLSL `float mapSpecimen(vec3 p)` SDF
export function createContourScanPass(mapSpecimenGLSL, {
  cDark = [0.02, 0.10, 0.075],
  cMid = [0.17, 0.45, 0.36],
  cPeak = [0.54, 0.82, 0.69],
} = {}) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uZoom: { value: 1.0 },
    uYaw: { value: 0.0 },
    uMorph: { value: 0.0 },
    uTime: { value: 0.0 },
    uDark: { value: new THREE.Vector3(...cDark) },
    uMid: { value: new THREE.Vector3(...cMid) },
    uPeak: { value: new THREE.Vector3(...cPeak) },
  };
  const frag = /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform float uZoom;
    uniform float uYaw;
    uniform float uMorph;
    uniform float uTime;
    uniform vec3 uDark;
    uniform vec3 uMid;
    uniform vec3 uPeak;

    float smin(float a, float b, float k) {
      float h = max(k - abs(a - b), 0.0) / k;
      return min(a, b) - h * h * h * k * (1.0 / 6.0);
    }
    mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    float sdTorus(vec3 p, vec2 t) { vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
    float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
      vec3 pa = p - a, ba = b - a;
      float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * h) - r;
    }
    float sdBox(vec3 p, vec3 b) {
      vec3 q = abs(p) - b;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
    }

    ${mapSpecimenGLSL}

    vec3 calcNormal(vec3 p) {
      vec2 e = vec2(0.0025, 0.0);
      return normalize(vec3(
        mapSpecimen(p + e.xyy) - mapSpecimen(p - e.xyy),
        mapSpecimen(p + e.yxy) - mapSpecimen(p - e.yxy),
        mapSpecimen(p + e.yyx) - mapSpecimen(p - e.yyx)
      ));
    }

    void main() {
      float aspect = 1920.0 / 1080.0;
      vec2 p = (vUv - vec2(0.5, 0.5)) * vec2(aspect, 1.0) / uZoom;
      vec3 ro = vec3(p.x * 1.85, p.y * 1.85, 2.5);
      vec3 rd = normalize(vec3(p.x * 0.12, p.y * 0.12, -1.0));

      float t = 0.0; bool hit = false; float minD = 1e6;
      for (int i = 0; i < 72; i++) {
        vec3 pos = ro + rd * t;
        float d = mapSpecimen(pos);
        minD = min(minD, d);
        if (d < 0.002) { hit = true; break; }
        t += d * 0.85;
        if (t > 4.6) break;
      }

      float scan = 0.85 + 0.15 * cos(gl_FragCoord.y * 6.2831853 / 3.5);
      float bgPhase = (vUv.x - 0.5) * 76.0 + sin(vUv.y * 9.0 + uTime * 1.8) * 1.1;
      float bgRibbon = pow(0.5 + 0.5 * cos(bgPhase), 3.0);
      float bgMask = smoothstep(0.94, 0.22, abs(vUv.x - 0.5) * 2.0);
      float halo = exp(-max(minD, 0.0) * 12.0) * 0.28;
      vec3 col = uDark * 0.25 * bgMask + uMid * 0.16 * bgRibbon * bgMask + uMid * 0.34 * halo;

      if (hit) {
        vec3 pos = ro + rd * t;
        vec3 N = calcNormal(pos);
        vec3 L1 = normalize(vec3(-0.2, 0.38, 0.90));
        float diff = max(dot(N, L1), 0.0) * 0.86 + 0.18;
        float ndotv = max(dot(N, -rd), 0.0);
        float fres = pow(1.0 - ndotv, 2.3);

        float zH = clamp((pos.z + 0.45) * 1.85, 0.0, 1.6);
        float phase = (vUv.x - 0.5) * (360.0 / uZoom) - zH * 30.0 - pos.y * 4.0 + sin(pos.y * 9.0 - uTime * 2.5) * 0.65;
        float wave = 0.5 + 0.5 * cos(phase);
        float ridge = pow(wave, 1.05);
        float crest = pow(wave, 3.0);

        float env = clamp(diff, 0.0, 1.08) * smoothstep(0.02, 0.30, ndotv);
        float intensity = env * (0.44 + 0.62 * ridge);

        vec3 bc = mix(uDark, uMid, clamp(intensity * 1.15, 0.0, 1.0));
        bc = mix(bc, uPeak, clamp(crest * env * 0.65 + max(intensity - 0.65, 0.0) * 1.2, 0.0, 1.0));
        bc += uMid * 0.28 * env + uPeak * 0.18 * fres * (0.4 + 0.6 * ridge);
        col = bc;
      }

      col *= scan;
      float vig = smoothstep(1.20, 0.44, length((vUv - 0.5) * vec2(1.45, 1.0)));
      col *= (0.38 + 0.62 * vig);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: frag,
    uniforms,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return { scene, camera, uniforms };
}
