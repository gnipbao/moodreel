# Gate 1 Decisions — Telemetry Specimen (视觉遥测标本)

Choices that measurement alone cannot settle. Each awaits user sign-off before building the reusable `kit/`, style frame (Gate 2), and demo film (Gate 3).

## 1. Style Name & Slug
- **Choice**: **Telemetry Specimen · 视觉遥测标本** (`slug: telemetry-specimen`)
- **Alternatives**: `Darkroom CV · 暗房机视` (more technical, narrower to CV), `Optical Spec · 光学标本` (softer, misses the live tracking instrumentation)
- **Evidence**: `ANALYSIS.md` — every frame unites two halves: a lone tactile 3D darkroom specimen (`78%` `#060706` void) and live pixel-space telemetry overlays.
- **Cost**: None; purely naming and discovery in `moodreel styles`.

## 2. Typography (Licence-Free OFL)
- **Choice**: **Inter** (Light 300 / Regular 400) for display titles, `WxH` dimensions, and coordinate clouds + **JetBrains Mono** (Medium 500) for compact HUD badges (`x: ### y: ###`) and numerical counters.
- **Alternatives**: **IBM Plex Sans + IBM Plex Mono** (warmer editorial-industrial tone); **Space Grotesk + Share Tech Mono** (more overtly sci-fi, risks drifting toward `hologram-hud`).
- **Evidence**: `study/evidence/type-lines.jpg` shows neutral geometric grotesque numerals (`145x126`, `x: 285 y: 265`, regular weight `400`, light titles `300`) paired with crisp monospace coordinate badges (`1.0%` height).
- **Cost**: Zero licence cost (both OFL); system/bundled webfont load adds `< 100 ms` startup.

## 3. Rendering, Real-Pixel CV & Material Engine
- **Choice**: **Three.js (`kit/three.js`) + 3D-parallax multi-palette GLSL interferometry (`kit/contour.js`) + real darkroom photographic specimens**, analyzed live per frame by a **deterministic real-pixel CV & optical waveform engine (`kit/cv.js`)** composited under `kit/telemetry.js`.
- **Alternatives**: Pure procedural primitives without real photographic micro-detail (faster to bootstrap, loses tactile micro-surface realism); hardcoded/random CV boxes (drifts off subject contours).
- **Evidence**: `dossier/DOSSIER.md` flagged `3d camera` (`perspective 0.244`), `line-heavy` (`35,476 px`), and `bloom` (`glow 0.322`); pairing real open-licensed macro/SEM/cosmic specimens with `detectAdaptiveBlobs`, `detectEdgeFeatures`, `drawWaveformScopes`, `drawFeatureMesh`, and 3D-tilted amber/emerald/ruby GLSL contours delivers museum-grade fidelity while rendering 300 frames of 1080p in ~3.6 s via `framevelo`.
- **Cost**: Requires `kit/vendor/three/` copied into films that use this style (`~1.3 MB`, MIT).

## 4. Frame Rate & Telemetry Stepping
- **Choice**: Default to native **`15 fps`** staccato sensor cadence for high-impact teaser/art films (or `24 fps` smooth camera with `15 Hz` CV stepping via `step(t, 15)` for slower explainers).
- **Alternatives**: Smooth `60 fps` everywhere (loses the clinical sampled-sensor texture).
- **Evidence**: `vid01` is `15 fps` with `surges 2.9–4.0×` and crisp frame-stepped tracker updates; native `15 fps` makes 2-frame `bufferTear` glitches and rapid staccato strobes razor-sharp.
- **Cost**: Negligible; controlled by `film.json` `fps` and `step(t, 15)`.

## 5. Sound Palette Direction
- **Choice**: Dry tactile micro-percussion and industrial-ambient synthesis (mechanical shutter clicks, relay ticks, tight sub-bass drops, digital buffer-tear rips, rising harmonic sweeps, and a sharp `0.40 s` zero-point digital silence drop before resolution), mixed to `-14 LUFS`.
- **Alternatives**: Continuous ambient drone without percussive transients (loses staccato analytical bite).
- **Evidence**: `study/measure/rhythm.json` measured punchy rhythmic clarity (`1.0`, `-7.7 dB` RMS) with cuts landing tightly on percussive transients.
- **Cost**: Original Python procedural synthesis keeps the pack 100% open-licensed.

## 6. Style Frame (Gate 2) & Brand-Free Official Demo (Gate 3)
- **Choice**: Keep the pack 100% brand-free and ship a **20.0 s, 15 fps five-act original demo — `TELEMETRY // SPECIMEN (10⁻⁶ m → 10¹⁷ m)`** — traversing 23 orders of magnitude of real open-licensed NASA/JWST/Wikimedia scientific specimens:
  1. **Act I (`0.0–4.2 s`) — Micro-Matter**: 3D gunmetal silicon microprocessor die (coordinate cloud + live waveforms → raw chrome → adaptive crimson `X` matrix → 2-frame `bufferTear`) → 16-bit SEM pollen (triangulation mesh + node-graph → `+32°` snap into `+` blob-tracking) → chambered Nautilus spiral → 2-frame SEM Diatom flash;
  2. **Act II (`4.2–8.4 s`) — Living Optics**: Bioluminescent jellyfish (feature web → 3D-tilted peach-amber GLSL contour CRT) → macro human iris inside frosted optical chamber (amber → emerald spectral flip → overlapping translucent deep-ruby `reticleLens` eclipse);
  3. **Act III (`8.4–12.4 s`) — Sculptural Interferometry**: Classical marble bust in 3D-tilted sage-emerald GLSL CRT with frequency surge → marble sculpture *Hélène* (Delaunay web + `+` tracking → high-voltage ruby-crimson 3D contour CRT → 2-frame `bufferTear`);
  4. **Act IV (`12.4–17.0 s`) — Cosmic Singularity**: NASA SDO solar plasma outburst (amber → emerald diagonal plasma flip → triple ruby lenses) → JWST Southern Ring Nebula & Hubble Crab Nebula Emerald CRT → 2-frame hyper-sync strobe surge culminating in orbital aurora CRT overload;
  5. **Act V (`17.0–20.0 s`) — Zero-Point Silence & Reveal**: `0.40 s` total digital silence obsidian vacuum resolving into a serene ISS curved sunrise horizon and minimalist wide-tracked `TELEMETRY` closing title.
- **Alternatives**: Corporate product explainer with mid-film caption cards (dilutes darkroom specimen purity).
- **Evidence**: Passes `moodreel scene-check` (`20/20` novel compositions), `moodreel frame-check`, and `moodreel pack --strict`.
- **Cost**: Renders 300 frames of 1080p in `< 5 s` locally and exercises every primitive in `kit/{specimen,telemetry,cv,contour}.js`.
