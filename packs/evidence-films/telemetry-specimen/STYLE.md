# Telemetry Specimen — Style Prompt

Telemetry Specimen · 视觉遥测标本 (`1920×1080`)

> Darkroom-lit procedural 3D specimens dissected live by razor-sharp 2D computer-vision telemetry — pairing tactile chrome, frosted glass, marbled mineral, and depth-contour shaders with clinical coordinate clouds, detection masks, circuit traces, and reticles.

## 1. Essence, and what it is not

Five traits define a frame at a glance:

1. **Isolated 3D specimen in an obsidian void.** One primary subject covers `15%–35%` of the frame near centre (`centroid ~[0.49, 0.54]`) on near-black `#060706` (`L* 1.8`, `65%–90%` of frame area), framed by wide margins (`14%–25%`) and often a deep oval vignette (`0.6–1.0`).
2. **Physical 3D volume under clinical 2D machine vision.** Every shot contrasts tactile 3D shading (`kit/three.js` / GLSL) with flat, razor-sharp 2D pixel annotations (`edge sharpness ~0.34`): coordinate tags (`x: ### y: ###`), `WxH` labels, translucent `X` masks, `+` blob crosshairs, quadrant-arc reticles, curved node-graphs, or orthogonal circuit traces.
3. **Achromatic darkroom base, single-signal chromatic accent.** Neutrals (`#060706`, `#323334`, `#535455`, `#848888`, mean chroma `3.4`) carry `85%–92%` of the frame; saturated colour (`5%–12%` area) is reserved for one active optical state or detection signal per shot, with optical bloom (`glow ~0.32`) around emitters.
4. **Procedural materiality.** Subjects never use flat cartoon fills: they render as dark-chrome relief, frosted volumetric glass, domain-warped monochrome stone, or depth-displaced topographic contour waves, finished with fine grain (`1.0–1.5` levels) and selective horizontal scanlines (`~2.3–3.5 px` period).
5. **Staccato analytical cadence.** Calm inspection alternates with sharp surges (`2.9–4.0×` median speed) at a stepped sensor cadence (`15–24 fps`), switching telemetry overlays abruptly on a continuing specimen.

**What it is not.** Not **Sci-Fi Hologram HUD** (`hologram-hud`): subjects are solid, darkroom-lit physical forms, not glowing translucent UI wireframes. Not **ASCII Glitch Launch** (`ascii-glitch-launch`): micro-telemetry pins to features instead of full-screen headline grids. Not **ASCII / CRT Terminal** (`ascii-crt`): scanlines belong to depth-contour passes, not a text monitor. Not **Dark Tech Keynote** (`dark-keynote`) or **Blueprint** (`blueprint`): no corporate slide layouts or drafting sheets.

## 2. Materials & rendering

Three ordered layers build every shot:

1. **Darkroom ground (backdrop).** Pure `#060706`, a frosted dark perspective chamber with feathery mist beams, or a soft monochrome studio radial spotlight falling into a heavy oval vignette (`0.86`).
2. **Real photographic or procedural 3D specimen (world space, `kit/three.js` / GLSL / darkroom plates).** Deterministic from `t`:
   - *Dark-chrome relief*: high metalness (`0.78–0.85`), low roughness (`0.22–0.28`) procedural or macro-photographed relief & bump maps with top-left key/rim lighting so flats sink into `#060706` and raised edges flash silver.
   - *Darkroom photographic specimens*: high-detail macro, SEM, museum sculpture, or deep-space photography smoothly feathered into `#060706` with continuous radial vignettes (never hard binary cutouts) so natural surface detail feeds live CV detectors.
   - *Volumetric optical emitter*: soft radial core, thin saturated Fresnel rim, and additive halo (`glow ~0.32`) inside translucent frosted walls.
   - *Domain-warped mineral*: 3D FBM marble shader (`#323334` slate base, `#848888`–`#c8caca` veins) with overhead-front studio lighting and soft ambient occlusion at joints.
   - *3D-parallax depth-contour interferogram (`kit/contour.js` / `specimen.js`)*: analytical 3D SDF or Gaussian-smoothed photographic luminance height field with multi-step parallax tilt displacing a vertical sine grating (`phase = x * freq - k * z`) and optional cross-harmonics into glowing contour bands (`18–24 px` period at 1080p) across three darkroom phosphor ramps (sage-emerald `#549877`, warm peach-amber `#e9ab89`, or high-voltage ruby `#a61b3e`) plus subtle background ribbons and `3.5 px` horizontal CRT scanlines.
3. **Live pixel-driven 2D CV telemetry & grain (screen space, `kit/cv.js`, `kit/telemetry.js`).** Either project 3D landmarks via `L.toScreen()` or render the clean specimen to an offscreen canvas first and drive overlays directly from real per-frame pixels (`detectAdaptiveBlobs`, `detectEdgeFeatures`, `sampleBrightCoords`, `extractLumaProfiles`). Keep crisp `1.0–2.6 px` strokes and zero blur so annotations slice cleanly across bloom. Finish with fine grain (`1.08 levels`, `grain()` in `kit/texture.js`).

## 3. Colour logic

- **Neutral darkroom base.** Ground is `#060706` (`L* 1.8`). Neutrals (`#060706`, `#323334`, `#535455`, `#848888`) hold `85%–92%` of the frame; outer corners always return to near-black (no full-bleed bright grounds).
- **Selective signal colour.** Keep chromatic area within `5%–12%` (`7.3%` measured), using one active hue family per shot (at most two) strictly for an optical emitter, detection lens/mask, or sensor pass.
- **High legibility.** Primary data ink holds `≥ 7:1` contrast (`10.23:1` measured); dark translucent blob boxes (`45%–60%` black) knock back textured surfaces behind white `+` marks.

**Example palette (measured from `vid01`; other signal hues open in §11):**
Ground `#060706` (`78.0%`) · Neutrals `#323334`, `#535455`, `#848888` (`6.2%`, `4.4%`, `1.5%`) · Warm emitter ink `#e9ab89` (`1.0%`) & rim `#cf6b4d` (`0.15%`) · Crimson mask/lens `#a61b3e` (`0.23%`), `#571422` (`1.15%`) · Phosphor emerald scan `#082412` (`3.0%`), `#1a5333` (`2.8%`), `#549877` (`2.0%`).

## 4. Type & subtitles

- **Faces (OFL, inferred from `type-lines.jpg`).** **Inter** (Light 300 / Regular 400) for display titles, `WxH` dimensions, and coordinate clouds; **JetBrains Mono** (Medium 500) for compact HUD badges (`x: ### y: ###`).
- **Size tiers (% of `1080 px` height).** Micro telemetry `1.0%–2.2%` (`11–24 px`); body callouts `3.5%–5.0%` (`4.6%` measured); display titles `7.0%–9.0%` (`8.2%` measured, `1.78×` body).
- **Subtitles.** Set inside clean dark HUD plates (`rgba(6, 7, 6, 0.85)`, `1 px` border or corner brackets) in the lower safe band (`y = 84%–93%`). Hold readable text `≥ max(1.8 s, CJK/4.5 + other/15 + 1.5 s)` and report via `texts()`. Ambient `x:/y:` tracker tags are visual texture.

## 5. Motion quality

- **Cadence & stepping.** Measured at `15 fps`; films may run at `24 fps` for smooth 3D camera motion while stepping CV overlays at `12–15 Hz` (`step(t, 15)`).
- **Surges & easing.** Calm inspection (`hold ~0.33 s`) alternates with sharp surges (`2.9–4.0×` median `185 px/s`). Moves run `0.45–0.75 s` (`median 0.53 s`), exits `0.50–0.60 s`. Because the short reference isolated no single ease with confidence, default to decisive **ease-out (`power3.out` / `cubic-bezier(0.22, 1, 0.36, 1)`)** for pushes/scales and **hard 0-frame snaps** for mode switches and hue flips.
- **Beat alignment (optional).** Strong rhythmic clarity (`74.9 BPM`, `50%` cuts on beat vs `17%` chance); land mode switches and cuts on beats or hats when scored.
- **Locked anchors.** Full-frame crosshairs and darkroom vignette hold still in screen space.

## 6. Camera grammar

| Move | Expresses | Can serve |
|---|---|---|
| Locked frame | Clinical measurement | Reading a HUD plate; landing a mode-swap |
| Slow turntable yaw (`8°–45°`) | Material & relief depth | Metallic craft; mineral texture; 360° scan |
| Ease-out push-in (`10%–25%`) | Entering internal structure | Contour scan; key detail reveal |
| Instant angle snap (`30°–70°`) | Re-indexing the subject | Shifting from graph overview to blob-tracking |
| 1-frame buffer tear | Sensor dropout accent | Punctuating a state switch |

Frame the specimen inside the central `55%` width and `70%` height (`min margin ≥ 6%`, typical `14%–25%`); flash calibration squares in outer margins (`x < 25%` or `> 75%`). Prefer hard cuts (`0 s`) and in-place overlay swaps; brief `0.13 s` dissolves are permitted between material worlds.

## 7. Sound palette

*(Inferred from `vid01`'s punchy `-7.7 dB` RMS rhythm.)* Dry tactile micro-percussion — mechanical shutter clicks, relay ticks, muted hi-hats, taut sub-pulses, brief digital glitch bursts on buffer tears, and glassy swells under optical emitters. Insert `0.1–0.3 s` micro-silences before surges; mix to `-14 LUFS`, ducking beds under voice.

## 8. Native moves

- **Telemetry Mode-Swap.** Keep the specimen turning while snapping the real-pixel CV layer across modes (coordinate cloud → adaptive crimson `X` masks → triangulation mesh & Bezier node-graph → dark blob `+` boxes). *Fits content like:* hardware audits; microscopy studies; diagnostic escalation reels.
- **3D-Parallax Contour Interferogram.** Feed an SDF or real photographic luminance map through `kit/contour.js` with height parallax tilt, `3.5 px` CRT scanlines, full-frame crosshairs, navy `coordBadge`s, and a live edge waveform scope — shifting cleanly between sage-emerald (`#549877`), peach-amber (`#e9ab89`), and ruby-crimson (`#a61b3e`). *Fits content like:* spatial-sensor demos; sculpture/terrain scans; acoustic or cosmic reveals.
- **Optical State Flip + Circuit Routing.** Flip an enclosed chamber's chromatic state in 1 frame and re-route orthogonal circuit traces between Sobel-detected crosshair nodes. *Fits content like:* spectral shifts; state-machine transitions; mode comparisons.
- **Lens Reticle Inspection.** Glide translucent deep-ruby discs rimmed by 4-quadrant pale-blue arc brackets and ice-white dots across a luminous core, eclipsing into overlapping macro lenses. *Fits content like:* optics studies; focus escalations; multi-zone inspection.
- **Optical Waveform Scope & Feature Triangulation.** Sample real horizontal/vertical luminance profiles (`extractLumaProfiles` → `drawWaveformScopes`) along frame borders and weave k-nearest Sobel corners (`drawFeatureMesh`) over organic or mineral textures. *Fits content like:* live sensor framing; scientific specimen analysis; structural geometry reveals.
- **Single-Frame Buffer Tear & Zero-Point Silence Drop.** Black out a central horizontal band for 1–2 frames with displaced column slices on glitch bursts, and resolve high-density staccato surges into a `0.40 s` total obsidian silence vacuum before a clean minimalist closing title. *Fits content like:* rhythmic teaser accents; climax-to-resolution pacing.

## 9. Pitfalls of the medium

- **Over-lit chambers/backdrops.** Keep frosted glass edges subtle (`10%–24%` alpha) and frame edges returning to `#060706` so luma doesn't wash out.
- **Hard binary photo cutouts.** Never threshold a photograph with a jagged binary mask; feather darkroom specimens smoothly with continuous radial gradients so fine structures melt naturally into `#060706`.
- **Binary zebra contour stripes.** Lift sinusoidal contour troughs (`0.40–0.46`) with a soft mid-tone bloom veil to prevent aliasing and preserve CRT phosphor feel.
- **Fake random CV overlays or mid-film PPT clutter.** Compute coordinates, blobs, meshes, and waveforms from the actual rendered specimen canvas (`kit/cv.js`), and hold typography out of staccato surges unless a clean HUD plate is strictly needed.
- **Sub-pixel telemetry vanishing in H.264.** Keep strokes `1.5–2.6 px`, text `≥ 11 px`, and back busy overlays with `rgba(6, 7, 6, 0.85)` plates.
- **Re-staging reference props.** Never reuse the reference's specific objects; always build or photograph new specimens for the topic.

## 10. Engine

Reusable primitives live in `kit/` (`kit/tokens.js`, `kit/motion.js`, `kit/specimen.js`, `kit/telemetry.js`, `kit/cv.js`, `kit/contour.js`) alongside `kit/three.js`, `kit/texture.js`, `kit/core.js`, `kit/stage.js`:

- `specimen.js`: `darkroomBackdrop()`, `applyOvalVignette()`, `frostedChamber()`, `chromeReliefMaterial()`, `marbleMaterial()`, `createContourScanPass()`.
- `contour.js`: `createImageContourPass()`, `CONTOUR_PALETTES` (`emerald`, `amber`, `ruby`) — 3D parallax height-displaced Rutt-Etra GLSL interferogram for any image or canvas texture.
- `cv.js`: `detectRealBlobs()`, `detectAdaptiveBlobs()`, `detectMotionBlobs()`, `detectEdgeFeatures()`, `sampleBrightCoords()`, `extractLumaProfiles()`, `drawWaveformScopes()`, `drawFeatureMesh()`, `drawAltitudeTicker()` — deterministic real-pixel computer vision, motion differencing & live optical waveforms.
- `telemetry.js`: `coordCloud()`, `redXBox()`, `circuitTrace()`, `crosshairNode()`, `reticleLens()`, `iceDot()`, `nodeGraph()`, `blobTrack()`, `bracketBox()`, `coordBadge()`, `floatSquare()`, `hudCaptionPlate()`, `bufferTear()`.

Minimal example on a new specimen (offscreen pixel-driven CV + live waveform):

```js
import { stage } from './kit/stage.js';
import { PALETTE, TEXTURE } from './kit/tokens.js';
import { bracketBox, coordBadge, redXBox } from './kit/telemetry.js';
import { detectAdaptiveBlobs, detectEdgeFeatures, extractLumaProfiles, drawWaveformScopes } from './kit/cv.js';
import { grain } from './kit/texture.js';

stage({ width: 1920, height: 1080, duration: 8, background: PALETTE.ground,
  draw: (g, t) => {
    // 1. Draw clean 3D or photographic specimen onto offscreen `specCanvas`, then blit to `g`:
    g.drawImage(specCanvas, 0, 0);
    // 2. Drive razor-sharp 2D telemetry strictly from real specimen pixels:
    for (const b of detectAdaptiveBlobs(specCanvas, { maxCount: 16 })) redXBox(g, b.x, b.y, b.w, b.h, `${b.w}x${b.h}`);
    for (const [px, py] of detectEdgeFeatures(specCanvas, { maxCount: 8 })) coordBadge(g, px + 8, py - 4, px, py);
    drawWaveformScopes(g, extractLumaProfiles(specCanvas));
    bracketBox(g, 640, 210, 640, 660, { hatch: true });
  },
  finish: (g, t) => grain(g, 0.014, Math.floor(t * 15), { ground: PALETTE.ground }),
});
```

## 11. Variation space

Films freely choose their **3D specimens**, **signal hues** (cobalt, sodium gold, ultraviolet, or ice-cyan in place of crimson/emerald on `#060706`), **pacing** (`3–5 s` calm explainer holds vs `0.5–1.2 s` teaser cuts), **overlay density**, and **caption/voice layer**.

- **Three structures:** (1) *Single-Artifact Deep Dive* (`20 s` continuous inspection cycling five telemetry passes on one prototype); (2) *Comparative Specimen Split* (alternating cuts between two 3D models flipping amber → emerald past threshold); (3) *Diagnostic Escalation* (calm title study accelerating onto a beat grid as trackers lock onto a deforming sculpture).
- **Three openings:** (1) Full-width cyan crosshair sweeping into `#060706` to lock onto an emerging machined prism; (2) Empty frosted chamber where an orthogonal circuit draws in and ignites a refractive torus; (3) Quiet spotlight on a rotating origami shell with one minimal `bracketBox` and Light display title.
- **Three endings:** (1) All telemetry snaps off in 1 frame, leaving the lone physical specimen settling into darkness; (2) Contour scan collapses into one crisp horizontal rule holding a HUD wordmark for `2.5 s`; (3) Outer-margin `floatSquare` flashes as the bounding box shrinks into a centred `WxH` mark.

---

How our demo was made (story, shots, score, end card, build): [DEMO.md](DEMO.md). Read it after your treatment exists.
