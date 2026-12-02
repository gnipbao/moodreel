// 3D-parallax GLSL Rutt-Etra contour interferometer (emerald, amber, ruby).
import { THREE } from './three.js';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uTexAspect; // [imgAspect, canvasAspect]
  uniform float uZoom;
  uniform vec2 uPan;
  uniform float uTime;
  uniform float uFreq;
  uniform float uDisp;
  uniform float uGamma;
  uniform vec2 uTilt;      // 3D parallax elevation vector (e.g. [0.025, 0.015])
  uniform float uCross;    // optional subtle horizontal topographic cross-harmonics (0..1)
  uniform vec3 uDark;
  uniform vec3 uMid;
  uniform vec3 uPeak;

  vec2 coverUv(vec2 uv) {
    vec2 p = (uv - vec2(0.5)) / uZoom + uPan;
    float r = uTexAspect.y / uTexAspect.x;
    if (r > 1.0) p.x *= r; else p.y /= r;
    return p + vec2(0.5);
  }

  float sampleLuma(vec2 uv) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    vec3 c = texture2D(uTex, uv).rgb;
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  float smoothLuma(vec2 uv) {
    vec2 e = vec2(0.0042, 0.0042);
    float l0 = sampleLuma(uv);
    return (
      l0 * 4.0 +
      (sampleLuma(uv + vec2(e.x, 0.0)) + sampleLuma(uv - vec2(e.x, 0.0)) +
       sampleLuma(uv + vec2(0.0, e.y)) + sampleLuma(uv - vec2(0.0, e.y))) * 2.0 +
      (sampleLuma(uv + e) + sampleLuma(uv - e) +
       sampleLuma(uv + vec2(e.x, -e.y)) + sampleLuma(uv + vec2(-e.x, e.y)))
    ) / 16.0;
  }

  void main() {
    vec2 baseUv = coverUv(vUv);

    // 3-step parallax height relief warp -> real 3D physical extrusion of bright photographic surfaces!
    float h0 = smoothLuma(baseUv);
    vec2 tuv = baseUv - uTilt * h0 * 0.55;
    float h1 = smoothLuma(tuv);
    tuv = baseUv - uTilt * (0.5 * h0 + 0.5 * h1);

    float lSmooth = smoothLuma(tuv);

    // Secondary wider blur for soft glowing phosphor silhouette envelope
    vec2 e2 = vec2(0.012, 0.012);
    float lWide = (
      lSmooth * 2.0 +
      sampleLuma(tuv + vec2(e2.x, 0.0)) + sampleLuma(tuv - vec2(e2.x, 0.0)) +
      sampleLuma(tuv + vec2(0.0, e2.y)) + sampleLuma(tuv - vec2(0.0, e2.y))
    ) / 6.0;

    // Local gradient rim highlight for razor-sharp 3D sculptural edges
    vec2 eg = vec2(0.0035, 0.0035);
    float gx = sampleLuma(tuv + vec2(eg.x, 0.0)) - sampleLuma(tuv - vec2(eg.x, 0.0));
    float gy = sampleLuma(tuv + vec2(0.0, eg.y)) - sampleLuma(tuv - vec2(0.0, eg.y));
    float grad = clamp(length(vec2(gx, gy)) * 3.8, 0.0, 1.0);

    float zHeight = pow(clamp(lSmooth, 0.0, 1.0), uGamma);

    // Fine 3.5px horizontal CRT scanline modulation across entire frame
    float scan = 0.81 + 0.19 * cos(gl_FragCoord.y * 6.2831853 / 3.5);

    // Subtle darkroom background vertical oscilloscope wave ribbons
    float bgPhase = (vUv.x - 0.5) * 76.0 + sin(vUv.y * 8.5 + uTime * 2.1) * 1.25;
    float bgRibbon = pow(0.5 + 0.5 * cos(bgPhase), 3.2);
    float bgMask = smoothstep(0.95, 0.20, abs(vUv.x - 0.5) * 2.0);
    vec3 bgCol = uDark * 0.22 * bgMask + uMid * 0.13 * bgRibbon * bgMask;

    // Rutt-Etra vertical interferogram displaced by real 3D photographic height!
    float phase = (vUv.x - 0.5) * (uFreq / uZoom) - zHeight * uDisp + sin(vUv.y * 9.5 - uTime * 2.6) * 0.65;
    float wave = 0.5 + 0.5 * cos(phase);

    // Optional horizontal topographic contour ring blend (uCross > 0)
    float hPhase = (vUv.y - 0.5) * (uFreq * 0.55 / uZoom) + zHeight * (uDisp * 0.85) - uTime * 1.4;
    float hWave = 0.5 + 0.5 * cos(hPhase);
    wave = mix(wave, max(wave * 0.85, hWave * 0.92), clamp(uCross, 0.0, 1.0));

    float ridge = pow(wave, 1.15);
    float crest = pow(wave, 3.4);

    float mask = smoothstep(0.045, 0.20, lWide);
    float env = clamp(zHeight * 1.18, 0.0, 1.14);
    float intensity = env * (0.38 + 0.68 * ridge) + grad * 0.20 * ridge;

    vec3 fgCol = mix(uDark, uMid, clamp(intensity * 1.15, 0.0, 1.0));
    fgCol = mix(fgCol, uPeak, clamp(crest * env * 0.78 + max(intensity - 0.64, 0.0) * 1.28, 0.0, 1.0));
    fgCol += uMid * 0.22 * env + uPeak * 0.16 * grad * env;

    vec3 col = mix(bgCol, fgCol, mask);
    col += uMid * 0.20 * smoothstep(0.02, 0.18, lWide) * (1.0 - mask);
    col *= scan;

    float vig = smoothstep(1.24, 0.40, length((vUv - 0.5) * vec2(1.45, 1.0)));
    col *= (0.34 + 0.66 * vig);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export const CONTOUR_PALETTES = {
  emerald: {
    dark: [0.016, 0.095, 0.072],
    mid: [0.16, 0.47, 0.36],
    peak: [0.62, 0.90, 0.77],
  },
  amber: {
    dark: [0.10, 0.042, 0.020],
    mid: [0.56, 0.31, 0.19],
    peak: [0.96, 0.76, 0.60],
  },
  ruby: {
    dark: [0.09, 0.012, 0.032],
    mid: [0.54, 0.08, 0.20],
    peak: [0.98, 0.52, 0.64],
  },
};

export function createImageContourPass() {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uTex: { value: null },
    uTexAspect: { value: new THREE.Vector2(1.0, 1920 / 1080) },
    uZoom: { value: 1.0 },
    uPan: { value: new THREE.Vector2(0, 0) },
    uTime: { value: 0.0 },
    uFreq: { value: 360.0 },
    uDisp: { value: 34.0 },
    uGamma: { value: 0.90 },
    uTilt: { value: new THREE.Vector2(0.0, 0.0) },
    uCross: { value: 0.0 },
    uDark: { value: new THREE.Vector3(...CONTOUR_PALETTES.emerald.dark) },
    uMid: { value: new THREE.Vector3(...CONTOUR_PALETTES.emerald.mid) },
    uPeak: { value: new THREE.Vector3(...CONTOUR_PALETTES.emerald.peak) },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const texCache = new Map();
  function setTexture(img) {
    let tex = texCache.get(img);
    if (!tex) {
      tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      texCache.set(img, tex);
    }
    uniforms.uTex.value = tex;
    uniforms.uTexAspect.value.set(img.width / img.height, 1920 / 1080);
  }

  return { scene, camera, uniforms, setTexture };
}
