# Changelog

## Unreleased · Video analysis and rendering

- `compare --motion` now derives the detailed report from the same frame pairs used for scoring. Its JSON file
  keeps the original format. `dossier` draws arrows from the measured flow and reads two keyframes at a time.
- Decoding now builds one writable RGB buffer in chunks. Motion analysis reuses shot thumbnails until stabilisation
  changes the frames. The palette pass checks for scanlines without repeating the full texture analysis.
- The optional CSD encoder now stays in float32 under NumPy 2. The last decimal of a stored style vector may change.
- Chrome reuses the prepared page for the first worker, skips remuxing a single MP4 segment and batches text samples
  for reading-time checks. Its reported video time now includes browser launch and page preparation.
  [Benchmarks and output checks](docs/research/render-speed.md#2026-12-12-视频分析与短片渲染复测)

## Unreleased · Style Pack: Telemetry Specimen

- Added the distilled **`telemetry-specimen`** (*Telemetry Specimen · 视觉遥测标本*) style pack under `packs/evidence-films/telemetry-specimen/`:
  - Darkroom-lit real photographic & 3D specimen kit (`kit/specimen.js`, `kit/telemetry.js`), live pixel-driven CV & motion-differencing engine (`kit/cv.js` — adaptive blobs, frame-difference motion blobs, Sobel feature triangulation mesh, real horizontal/vertical luminance waveform scopes), real `1.42×` optical magnifying spectroscopic `reticleLens`, and a 3D-parallax multi-palette GLSL Rutt-Etra contour interferometer (`kit/contour.js` — emerald, amber, ruby).
  - Includes a brand-free 20 s 15 fps five-act multi-scale demo (`demo/`), full open-licensed attribution (`demo/CREDITS`), and passing `frame-check` (`97%` coverage, `0%` off-palette), `scene-check` (`20/20` novel), and `moodreel pack --strict` verification.

## Unreleased · Documentation

- Both homepages now open with [three reference/remake comparisons](docs/assets/remakes/README.md), with animated previews, full films with sound and a 26-second highlights reel.

- The [English](README.md) and [Chinese](README.zh-CN.md) READMEs feature an original looping cover and excerpts from two example films. The quickstart walks through rendering and measuring *First Light*. The [workflow guide](docs/workflows.md) keeps the detailed production and evaluation instructions.

## Unreleased: compare reads the same frames from the same pictures

- `moodreel compare` (and `moodreel measure`'s shot reading) now take frame k of a window as the picture on screen at
  t0 + k / 30 (`moodreel.video.window`). They used ffmpeg's own seek and resampling (-ss before -i, -t, the fps
  filter's defaults), and where that resampling started depended on the file: the same pictures with and without an
  audio track came out one 30 fps step apart at 23 of 38 window starts tried, which moved a window's score (one window
  of a 77 s remake read 0.640 with its soundtrack and 0.587 without).
- Motion is measured on every pair of neighbouring frames, not every other one. At 30 fps a 24 fps film repeats a
  frame every fifth step and a drawing on twos changes every 2.5 steps, so every other pair caught a change or missed
  it whole by where the window began: a single jump read 0.12 or 0.00 from starts a frame apart. On eight windows of
  the same remake, starting a window a third of a frame later moved its score by up to 0.244 before and 0.045 now.
- Scores computed before this change are not comparable with new ones: recompute a previous pass before reading the
  difference (`--against`).

## Unreleased: 3DCodeVerse's showcase engine in kit/3dcv, non-commercial

- `kit/3dcv/`: the look engine and shot runtime of 3DCodeVerse's awesome showcase, ported from round r02 of its
  film's code and kept under the showcase's licence, CC BY-NC-SA 4.0.
  - **The modules.** `look.js`: a ramp material that follows the scene's first directional light, its stipple
    anchored to the surface, tuned presets, a graded sky dome and the env every material shares. `post.js`: `Post`,
    a supersampled HDR chain (tinted SSAO, depth of field, motion smear, bloom, lens, an optional Kuwahara pass,
    grain weighted by tone). `paint.js`: seeded painted textures. `text.js`: stroke lettering without fonts.
    `util.js`: seeded random numbers, eases, keyframe tracks, splines and camera rigs. Below a new header and the
    three.js import, `look.js`, `post.js`, `paint.js` and `util.js` are the source line for line; `text.js` also
    has neutral default words where a film's on-screen words were.
  - **The adapter**, `film({ width, height, ss, shots, extras, query })` in `stage.js`, in place of the showcase's
    page boot: shot modules (`{ id, frames, hold, ss, init(ctx), render(ctx, n) }`, global frames at 24 fps) mounted
    in `stage()` through `prepare` and `draw`, each with its own ctx, scene and camera, sharing one renderer on a
    canvas kept off the page and one `Post` per supersampling factor. The state a shot's init leaves in the look env
    and the renderer is kept and put back before each of its frames, and every init starts from the same first
    state. `hold: 2` draws on twos while the grain's `flicker` share moves on every output frame; a `render` that
    returns a Promise throws, since the stage renders synchronously; the page needs no import map.
    - Tested (tests/test_3dcv.py, on a throwaway film): a frame the same pixel for pixel rendered twice in a row,
      after a shot that changes the env and the renderer, and in a film without that shot; a shot's tone mapping,
      exposure, shadows, haze and tint not left to the next; on twos, frames 26 and 27 identical with `flicker: 0`,
      a held pair at `flicker: 0.3` between 0.02 and 2 levels apart on average with the subject in place, and the
      next drawing more than 8 px on; the grain's fine spread on mid-grey above 2 levels and over three times that
      on near-white; a painted texture the same for the same seed and different for another; one renderer, one
      `Post` per supersampling factor, and the stage's canvas still the only one on the page.
  - **The licence.** CC BY-NC-SA 4.0, as the showcase: non-commercial, credited, adaptations under the same terms.
    Each file's header names its source file, round, git blob and changes; `kit/3dcv/LICENSE` lists them all, and
    `kit/3dcv/README.md` (in Chinese) documents the API. The rest of the repository stays MIT and takes no code from
    kit/3dcv.
- `moodreel film new ... --with 3dcv`: kit/3dcv is now left out of new films unless asked for. With the option, the film
  gets the folder with its LICENSE (not its README), three.js beside it when the style has none, and a CREDITS line
  naming the source and CC BY-NC-SA 4.0 and saying the film is for non-commercial use only. `moodreel wall make`
  never includes it. An unknown part (`--with` takes `3dcv` only) stops before anything is written.
- `moodreel film check` and `film deliver` put a missing three.js back for a film that imports kit/3dcv, which
  reaches three.js through kit/three.js without naming it in the film's own files.
- The help of every `--shots` option (compare, origin, diff, review, camera, look, direct and the rest) now says it
  takes a JSON file of windows; it read "windows as JSON", and a JSON string passed there fails to open.
- Docs: the licence boundary and the acknowledgement in both READMEs, a 3DCodeVerse section in `NOTICE`, a `3dcv/`
  row in kit/README.md, and "The showcase's own engine: kit/3dcv" in drawing.md (when to use it rather than look3d
  and post3d, shots inside `stage()`, the shot module, one frame clock at 24 fps, on twos, the licence).

## Unreleased: an illustrated look for three.js, and characters carved from distance fields

- `kit/look3d.js`: a colour-ramp material for three.js, and the clock of the drawings.
  - **`ramp()`** reads no lights. A surface takes `shade`, `mid` or `lit` by how far it turns to a light direction,
    through wrapped diffuse: exactly `shade` at d = 0 and `lit` at d = 1, the steps `softness` wide, blended in
    gamma 2. On top: a terminator accent, a form shade on the side turned away, and a stipple on a lattice fixed in
    the object's rest-pose space, one output pixel across, each dot about one step along the ramp. A `boil` share of
    the dots is redrawn on each new drawing; `side` shades a sheet from both sides. Skinned and instanced meshes take
    it.
    - Measured: the lit pole and the shadow side within ΔE2000 0.33 and 0.00 of their colours; the shade-to-mid step
      18, 56 and 104 px wide at softness 0.1, 0.3 and 0.6 on the test sphere; under a pan of 12 px a frame the dots
      follow the surface (NCC 1.000 aligned with the motion, 0.001 aligned with the screen).
  - **`setFrame`, `frameOf`, `held`**: one frame number for every ramp material; `held(t, fps, hold)` is the time of
    the drawing on screen, for characters on twos under a camera on ones.
  - **`guard(renderer)`**: a shader that fails to compile throws, with its log and the lines it names, where three.js
    only logs it and draws black. A broken line of GLSL now fails `render.mjs still` with the compile log.
- `kit/post3d.js`: `chain(renderer, opts)`, the painterly finish in one call a frame.
  - Tinted occlusion from depth in two rings (`ao`, `aoTint`, `aoRadius`), thin-lens depth of field (`dof`), bloom in
    six levels that keeps its colour (`bloom`, `bloomThreshold`), a shoulder that keeps hue, a vignette, grain weighted
    by tone (`grain`, `grainSize`, `flicker`) and an airbrush mottle. With every pass off it is the plain render, pixel
    for pixel. It steps the ramps' stipple and its own grain on its `hold`; `draw.opts` regrades between frames (a
    shot's own grade), `draw.dispose()` frees its targets, and `POST3D` holds the defaults.
    - Measured: 1080p with every pass on, 7.7 ms a frame (median over 24 frames, 6.9 to 13.2, headless Chrome); with
      `hold: 2`, frames 2k and 2k + 1 of a still scene identical and the next drawing 4.46 levels off on average; the
      grain's spread 8.41 levels in the mid tones, 6.08 in the shadows, 1.37 in the highlights; the same frame rendered
      in two browsers identical.
- `moodreel.model3d` and `moodreel model build|check|sheet`: characters carved from signed distance fields (SDF).
  - **A spec** is a Python module: NAME, BONES, PARTS (each part a field from `sdf`: spheres, capsules, tapered limbs,
    ellipsoids, rounded boxes, cylinders, tori, placed and smooth-blended), POSES, COLLIDE, and optionally LANDMARKS,
    MATERIALS and EXPRESSIONS. The built-in `mannequin` (1.72 m, 33 parts; stand, walk and write) is the one to copy.
  - **`moodreel model build`**: surface nets with one vertex per piece of surface in each cell, so every mesh closes;
    the vertices pulled onto the surface by Newton steps and the normals taken from the field's gradient; skin weights
    per part, or handed across a joint (`along`); `<NAME>.json` beside `<NAME>.bin`.
    - Measured: a sphere's vertices within 1.03e-12 m of its surface and its normals exact; a sphere, a capsule and a
      smooth union each closed with an Euler characteristic of 2; the mannequin's 33 parts (146,540 vertices) in 0.48 s.
  - **`moodreel model check`**: JSON with each part closed or not, the floating parts (parts within 2 mm touch,
    measured in each other's fields; every part outside the biggest touching group floats) and, for each pose, the
    deepest penetration of each COLLIDE pair, read in the second part's field in its bone's rest frame.
    - Measured: the mannequin closed with nothing floating; its left hand moved 5 cm along the forearm names the hand
      and its five fingers; an arm turned 30 mm into the torso reads 30.0 mm; stand, walk and write read 0.0 mm.
  - **`moodreel model sheet`**: views across, poses down, labelled, rendered in headless Chrome in plain clay at one
    scale with a ground line, and `sheet.json` with each cell's box. 4 views by 3 poses in 1.11 s, the same pixel for
    pixel on two runs.
- `kit/figure.js`: a built model in three.js, read with plain fetch and typed arrays, one skinned mesh per part on one
  skeleton; `setPose`, `setExpression`, `reach` (two-bone IK), `aimHead`, `attach`, and `setMaterial` or
  `load(url, { material })` for any material per part or material name, with `fig.materials` holding the spec's
  MATERIALS.
  - Measured: the same 146,540 vertices and bounding box as the json (to 1.4e-17 m); posed in the browser it matches
    `moodreel.model3d.skin` to 4.4e-16 m over 5,879 vertices; `reach` lands the wrist on a point at 85 % of the arm's
    length to 0.00 mm.
- `drawing.md`, "An illustrated 3D film": the ramp, the finish, a grade per shot, on twos, SDF specs, the three model
  commands, proportions in units of one feature. `remaking.md`: a painted 3D film in order (the look engine, the
  characters, the shots). kit/README.md, SKILL.md and both READMEs. The look, the SDF figures and the spatial checks
  are ideas from 3DCodeVerse, credited in the README; none of its code.

## Unreleased: how it was made, and the remake frame by frame

- `moodreel origin <video>`: how each shot was made, before anything is rebuilt.
  - **Cuts to the frame** (`moodreel.check.cutlist`). A cut is a frame its predecessor can't predict through optical
    flow, standing out against its neighbours and against the steps two and three frames away (animation on twos
    changes as much there). A still that changes once, and a cut between two shots of one set under other light, count
    too; a change that comes back within two frames is a flash; fades and dissolves are kept apart.
    - Measured: 11 of 11 hard cuts in the motion bench's clean films, none extra; 10 of 11 in its degraded copies; 11
      of 12 in a 77 s painted 3D film (whose 21 scene windows held only 12 cuts), none extra; 3.6 s for that film.
  - **Each shot**: how much holds still; the camera's move and what moves on top of it, each on ones, twos or threes;
    texture read after a median; how smoothly the camera travels. From these a kind (graphics, render_3d, footage,
    still_pan, hold) and a route (canvas, three, three+assets, footage, still-pan, hold), in origin.json and ORIGIN.md
    with a strip per shot.
    - Measured on labelled films (code films, 3D renders, generated and filmed video): 92.6 % of the time right on the
      set the rules were read from, 86.3 % on a held-out set; it read 4 of 5 shots of the painted 3D film as a
      subject on twos, and none of our three.js remake's.
    - Filmed and generated footage look alike to numbers; the strips are there for the eye.
- `moodreel diff <reference> <remake>`: the remake frame by frame, as a list to fix.
  - Every cut matched on its frame (late, early, missed with what the remake does instead, or extra), both lengths,
    how late the sound runs (onset envelopes cross-correlated), black, flat or frozen stretches, and the six worst
    moments with the failing cell beside the reference's (DIFF.md, worst.jpg).
  - On a remake with five planted faults it named all five on their frames (a cut 12 frames late, a cut turned into a
    dissolve, ten black frames, the sound 120 ms late, half a second short) and nothing else.
  - `moodreel pass` writes it every pass.
- remaking.md: a first step (how was it made, and which renderer), the frame-exact rules (times as frames, graphics set
  on their frame, consecutive frames at every change, type sized from its ink, captions switched where their band is,
  motion blur, grain matched by look, one check at the end), and windows are not cuts. Ideas from rea-video and
  HyperFrames' reverse-any-video skill, credited in the README; none of their code.

## Unreleased: the social wall (社媒口碑墙)

- `moodreel wall search <product>`, `wall record <dir> --pick …`, `wall make <dir>`: a word-of-mouth wall, a product's
  real posts as cards on a 4K wall in perspective, made from one sentence.
  - **Search.** YouTube and Bilibili, which need no login. Only posts that name the product in their title, description
    or tags are kept. The search writes a numbered contact sheet and `CANDIDATES.md`, and flags the product's own
    account (官方), an uploader's no-reprint mark (禁止转载) and a post that says it is paid for (推广). It gets a Short's
    author through oEmbed.
  - **Pick and record.** Only the posts the user picks are recorded, each as its platform shows it, in a window sized
    for a 4K card (a video's page at a phone's width).
    - A failed page gets a second try, and each run's result is logged in `record.json`.
    - Recording a card again replaces it where it stands.
    - `--at` starts the video past an intro.
  - **Make.** Every card goes into `media/` and CREDITS with its author and link.
  - **Manners.** The browser loads one page at a time, never signs in, and stops at a bot check or a sign-in.
- `kit/wall.js`: the template, measured off a 5.5 s 4K template film.
  - **Look.** A black ground with a 96 px grid, and a condensed, slanted title line.
  - **Wall.** Rows of one height in CSS-like perspective (3000 px).
  - **Camera.** The wall turns 10.3° and comes round at 0.73° a second while it grows 0.66 % a second.
  - **Entrance.** A card every 35 ms, each fading in over 0.467 s (ease-out quart).
  - **Fit.** Checked against grey stand-ins of the reference's cards: every card within a few pixels through the clip,
    the title within 5 px, the grid exact, every fade frame for frame.
  - **Layout.** It picks the number of rows that makes the cards largest within a 3000 × 1389 box, which keeps the
    reference's margins.
- `references/produce/social-wall.md`: the flow, the rules, the template's values and how they were checked. SKILL.md
  now triggers on 口碑墙.

## Unreleased: open source

- The repository is public on GitHub ([gnipbao/moodreel](https://github.com/gnipbao/moodreel), MIT), with its full
  history.
- `CONTRIBUTING.md`: the setup, the ground rules (a film is a function of time, every number has a source, grammar
  not content, openly licensed assets, generated folders, no keys), and what a pull request carries. The READMEs link
  to it and start "Try it" from a clone.
- `pyproject.toml` and `package.json` name the repository; pyproject names the author.
- Signal Plates: its reference was another project's film (mexicat/pdoom-video, MIT), not the user's own work.
  - The intake and style.json now record it as `web`.
  - Its contact sheet leaves the pack, which keeps a reference sheet only for the user's own work.
  - Two evidence files no longer carry a local scratch path.

## Unreleased: Ink Chronicle, the third distilled pack

- `packs/east-asian-traditions/ink-chronicle`: Ink Chronicle · 墨字列传, distilled from the typography remake (Su Shi,
  定风波) through the three gates, the first style packed under the free-scenes rule: a kit of primitives only (type
  as matter, marks for any shape, a space to stage type in), a style frame of a gorge made of Tang verse, and a 26.7 s
  demo, 黄河, every scene invented for the river (scene-check: 25 of 26 frames new compositions, none copied).
- Fonts too large for the repository stay out of it: a pack names them in `kit/fonts/fetch.sh` (file, publisher's
  URL, sha256) and ignores them in `kit/fonts/.gitignore`; `demo/build.sh` fetches what is missing and refuses a file
  that isn't the approved one. The pack README names them, and `scripts/packs.py install` says when they are missing.
  Ink Chronicle's three CJK faces (74 MB) are fetched this way.
- `moodreel film new`: a style's fonts are credited from every `OFL*.txt` in its `kit/fonts` (one per family, or one
  OFL.txt), so a film in a style whose families each carry their own licence lists them all.
- `kit-and-scenes.md`, `writing-style-md.md`: the inventory includes the reference's closing image, and STYLE.md §11's
  example openings and endings are scenes too: none from the inventory.

## Unreleased: free scenes in distilled styles

- A distilled style carries its signature, not its reference's scenes. ANALYSIS.md inventories the reference's set
  pieces (what it staged to say its own things) as content; the kit holds primitives (materials, marks, type
  behaviours, the signature move, a staging space) and the set pieces go to `studies/`, which isn't packed; STYLE.md
  §6 and §8 are principles with the reference's uses as examples, and §10 lists the primitives. The demo and every film
  in the style invent their scenes. `references/distill/kit-and-scenes.md`; SKILL.md's distil and produce steps; the
  §6, §8 and §10 rows of `writing-style-md.md`.
- `moodreel scene-check <project> <film or stills>`: each frame's composition (its luma at 96×54, band-passed between
  blurs of 1.5 and 8 px) against every reference frame every 0.5 s; copies (0.70 and over) fail, close ones (0.55 to
  0.70) are leads to look at, near-blank frames aren't judged. Calibrated on the typography remake (42 % of frames
  copies) against its first demo (4 %), the voxel film and the ASCII glitch demo (none). It sees compositions, not
  ideas: the inventory is still read against the film.
- `moodreel motion-check`: a film's pace (holds, shot lengths, density) is its own, reported as advice and not failed;
  the style's character (durations, eases, overshoot, stagger, stepping, transitions) is still checked.

## Unreleased: the set by night, the sea as water

- `remaking.md`, "The set by night, and the sea as water": the typography remake's eighth round, on four more notes
  (compare 0.689 to 0.695, Jev 0.608 to 0.616): a fall timed by its curve; a set by night is the set by day with the
  lights changed (a camera fitted to the reference's layout, per-shot settings for what shots share); a darkening matched
  by its curve; water as waves in perspective with a soft, twinkling path and no white-out the reference lacks; an
  inline comment that switched a scene's lights off. "The typography film, in sum" now counts eight rounds.

## Unreleased: the motion designer's review

- `moodreel review` reviews a cut as its motion designer too (motion.md, motion-N.jpg): the reference's snaps (frames
  where its picture changes at once: a cut, a slam, a shatter, a flash) and whether the remake meets each on time, late
  or early, weaker, eased into a fade, or misses it; the remake's snaps the reference lacks; every 0.6 s the pictures'
  speed (optical flow) and change in place, flagging spans still or slow where the reference moves and fast where it
  holds; each flagged moment frame by frame, the reference over the remake. `--only stills|motion` runs one half. The
  remake loop's fifth step is now both reviews.
- `remaking.md`, "The motion designer's review" and "The typography film, in sum (seven rounds)": the fourth manual
  test concluded at compare 0.689 and Jev 0.608 (from 0.529 and 0.506). A still review can't see how a thing arrives;
  name the film's arrival grammar and build it once; a move's shape before its size; a figure walks with weight;
  details kept in motion; a colour fixed from stills can break a motion; the layout was right from the first cut, and
  detail and speed made the gain; when a review's fixes move the means by about 0.01, review another way.
- `directing.md`: the seventh round's readings (a name as an image, crows over 乌台; an arrival as a blow; a shut world
  closing in a circle; weather as a beat; a walk as weight and water).

## Unreleased: the producer's review

- `moodreel review <reference> <remake> --shots f --out d`: every window at full size beside the reference (sheets)
  and its ground, ink and accent colours audited, reference against remake (CIE76 dE; review.md flags those a viewer
  sees as off). The remake loop's fifth step: review a cut before it is shown, list the faults, read each shot's purpose,
  then fix.
- `remaking.md`, "The producer's review": the typography remake's fifth round (27 faults found, compare 0.638 to
  0.662, Jev 0.556 to 0.586): review every window, not the weakest; colour per part of the palette; build what a shot
  is for; draw the subject as its makers would (ink bamboo, a monk); fit a 3D camera to the layout; read the pixels'
  parts when the eye's score and theirs part; tools that edit code need their own boundaries.
- `directing.md`: the fifth round's readings (a transition as the next shot seen from elsewhere, a flight with a
  destination, colour leaving as an event, where the camera stands).

## Unreleased: words as the picture

- `remaking.md`, "Words as the picture": the fourth manual test, an 83 s motion-typography film (Su Shi, 定风波), four
  rounds: compare 0.529 to 0.638, Jev 0.506 to 0.556. Type read as families and told apart by their marks (〇, an
  upright Kai, a dotted zero); sizes from measured ink, not contact sheets (wrong by 1.4-2.8 times); particles as
  matter with a source and a destination; the reference's camera in a flat film; no texture it doesn't have; the
  weakest windows read at 640 px; the flow by cells in a flat film; a ground per scene; a pull-back as a field; a 3D
  camera composed from the layout.
- `directing.md`, "What a typography film's reading found": the three named shots read for their meaning (confinement
  then the charge, a collapse as gravity, an exit that lingers), and the motion grammar they gave.

## Unreleased: speed, window by window

- `moodreel compare --motion <window>[,<window>]`: where those windows' pictures move, when and which way. It shows the
  speed every 0.2 s and each 4 x 4 cell's mean flow, the reference's beside the remake's. An orbit shows its far cells
  running one way and its near ones the other; a dive shows its near cells climbing. A camera fit can read either as
  still, or as the move it should have been.
- `remaking.md`, "Speed, window by window": the thirteenth round. The 3D remake's off-speed windows were retimed by
  where the camera is, not only how fast it goes (the march dove where the reference rises: 2.55 to 1.57; the crowd is
  an orbit, not a tilt: 0.55 to 0.81). Also: a lock that lets go throws the camera, a paced camera stops where its
  measurement drops out, and a lock couples the windows it spans. `compare` 0.657 to 0.673, Jev 0.418 to 0.420.

## Unreleased: Blender's look in WebGL

- `kit/gl.js`: `post({ agx: 1 })`, Blender's AgX tone curve (three.js's implementation) in place of the film shoulder.
- `remaking.md`, "Blender's look in WebGL": the twelfth round. The 3D remake's world brought to its Blender render window
  by window (mean dE 20.0 to 6.4): AgX, the sky as environment light with a ground bounce, ambient occlusion from depth,
  and a shader-cache key per voxel variant (three.js caches a shader by the text of `onBeforeCompile`: the trees and
  walls had run the terrain's shader for four rounds). Matching the colour cost detail against the reference (`compare`
  0.651 to 0.640); local contrast after the look gave it back (0.657, the best of the twelve rounds; dE 7.1).

## Unreleased: the renderer's share, measured

- `remaking.md`, "The renderer's share, measured": the 3D remake's forest window rebuilt in Blender EEVEE from the
  film's own data (same layout, camera, critter): tone error 21 to 8, compare 0.66 to 0.68, structure and Jev's
  likeness unchanged; the renderer owns the colour, not the picture.

## Unreleased: a lens that carried on

- `remaking.md`, "A lens that carried on": the eleventh round of the 3D remake (a re-keyed span ends where it found the
  camera; diff a round against the last one; measure before believing an impression). The keyboard and the close-up
  back (0.59 to 0.62, 0.55 to 0.60), compare 0.651.

## Unreleased: the desk hop, the night hill, colour in the light

- `remaking.md`, "The desk hop, the night hill, colour in the light": the tenth round of the 3D remake (a lock needs
  subjects that pin it; streaks are a camera move; light what the reference lights; a night shot as a slope, a brow
  and a line; colour is in the light; when the judges disagree, look). The desk hop 0.48 to 0.68.

## Unreleased: moves with a shape

- `kit/follow.js`: an anchor's `speed` (0 holds, above 1 rushes through) or `speed: [in, out]` (a burst away, a stop
  dead); `follow(..., { pace: true })` covers the path between anchors in step with the reference's measured speed,
  so each move takes the reference's shape instead of one even pace between anchors.
- `moodreel camera`: each window's shape, its speed by thirds (speeds up, slows down, in and out, one pace); with
  `--against`, a move whose shape differs is named ("keeps one pace where the reference slows into its end").
- `kit/gl.js`: `post({ saturation })`, colour against grey after the tone shoulder.
- `remaking.md`, "Colour, scenes in the keys, moves with a shape": the ninth round of the 3D remake (colour measured as
  saturation and value; one character, one material; a key as a staged scene; a move's shape measured, then paced;
  compare 0.649, move shapes agreeing 22 of 36).

## Unreleased: detail, and the making acted

- `remaking.md`, "Detail, and the making acted": the eighth round of the 3D remake. Detail as the reference's grain at
  its size (turf tufts, a lawn's speckle, trees in contrasting cubes, keys read by their light), what is made cut into
  what is there, every making a beat the subject acts and the camera answers, an interface on the reference's clock
  (compare 0.648, Jev's likeness 0.418, director's notes 77).
- `directing.md`: "Every making is acted" added to the motion grammar.

## Unreleased: a director's reading

- `moodreel direct <reference> --shots f [--against <remake>] [--md f] [--allow-image-upload]`: opt-in Jev vision. Each
  window read as a director and a motion designer would: shot size, angle, composition, light, where the eye goes;
  from its start, middle and end frames, the camera's move, speed and ease, the subject's action, a reveal. Against a
  remake: the notes where it reads differently.
- `skills/moodreel/references/distill/directing.md`: reading a film as its director and its motion designer before
  remaking or distilling it; the 3D film's reading and its motion grammar.
- `remaking.md`, "The director's reading": the seventh round (compare 0.645, Jev's likeness 0.406).

## Unreleased: the opening, the dive, the fall, the meadow

- `kit/lock.js`: a scattered subject (a river, a town, a crowd) as `{ cloud: points }`, boxed by its points inside the
  frame; `visibleOf(camera, subject)`.
- `remaking.md`, "The opening, the dive, the fall, the meadow": the sixth round of the 3D remake (Jev's likeness 0.393,
  disagreeing checks 1; a lock only helps subjects laid out like the reference's; one colour per light; a falling
  camera zooms the ground; keep the film under version control).

## Unreleased: Jev looks, and the remake is locked to what it sees

- `moodreel look <reference> <remake> --shots f --spec look.json [--allow-image-upload]` (and `pass --vision`): opt-in
  Jev vision (jev-1.14.0, TypeSafe-Danger-Zone-Images). Frames of both films at three moments a window: each named
  subject's place and size in the remake against the reference (px), the checks that disagree (legends, a face, a
  title), how alike the pair is; the reference's answers cached by frame. Frames go as 1280 x 720 JPEG only with the
  flag; otherwise only `image-transfer-preview.json` is written.
- `moodreel track <video> --spec f --subjects a,b --checks c [--every s] [--js f]`: each subject boxed frame by frame,
  and the checks answered (a face, a heading), as `TRACK` and `CHECKS` for a film.
- `kit/lock.js`: the remake's camera and moving subjects solved onto the reference's boxes (visible parts, absent
  subjects pushed out of frame, a subject on its surface, smoothed and held moment to moment so it adds no motion).
- `render.mjs report <film>`: a film's own diagnostics (`window.REPORT()`), the lock's errors before and after.
- `remaking.md`, "Jev looks": the fifth round of the 3D remake (compare 0.614 to 0.637, Jev's likeness 0.332 to 0.383,
  disagreeing checks 17 to 3; names and the logo as the reference's when the maker may use them).

## Unreleased: judging faster, with Jev as an option

- `moodreel pass <reference> <film> --shots f --name pN [--against passes/pM] [--jev --allow-text-upload]`: one pass of
  a remake in one command: render, every window scored, the camera read, a contact sheet; about two minutes for a
  64 s film.
- `moodreel compare` scores its windows in parallel (36 windows: 90 s to 16 s, the same numbers).
- `moodreel triage <compare.json> [--camera f] [--allow-text-upload]`: opt-in. Jev (TypeSafe's typed-judgment API,
  `TYPESAFE_API_KEY`) judges every window's measures against the rest of the film and ranks what to fix first, with
  the kind of fix (camera, framing, light, motion, detail), in about four seconds. Numbers only, never frames;
  without the flag only the transfer preview is written; answers checked, cached, and never replaced by a guess.
- `remaking.md`, "The night, and judging faster": the fourth round of the 3D remake (night grass 0.30 to 0.55,
  lights on 0.39 to 0.51, mean 0.614).

## Unreleased: the set laid out for the camera

- `kit/follow.js`: only the reference's measured growth moves the camera; two anchors that aim at different distances
  no longer push it forward between them (it flew past its subject).
- `remaking.md`, "The set laid out for the camera": the third round of the 3D remake (a landing hill, houses built
  as the reference builds them, the subject laid along the measured camera, what the fit can't read).

## Unreleased: the camera, measured

- `moodreel camera <reference> [--against <remake>] [--shots f] [--js camera-data.js]`: a film's camera read off its
  picture window by window (travel, push, roll, and the turn and tilt they mean at a field of view), a remake's beside
  it with what is off ("pans the other way", "pushes in where the reference pulls out", "doesn't roll"), and the
  reference's track as a film module.
- `kit/follow.js`: `follow(MOTION, anchors, end, { own })` moves a remake's camera by that track between a few anchors
  (push integrated along the view, roll from the anchors, hand-keyed spans where the fit reads the subject).
- `remaking.md`, "The camera, measured": the second round of the 3D remake (mean 0.586 to 0.607, windows moving as the
  reference's to 18 of 36): the logo on the reference's grid, a real keyboard layout, the hops counted, the camera
  driven by the reference's track and anchored where its path already goes.

## Unreleased: a 3D one-take remake

- `moodreel compare --against <last pass's --json>`: each window's score change and the mean's, so a change is kept
  only where its window rose; `--sheet <file.jpg>`: the reference beside the remake at each window's middle, worst
  first, named and scored. The report's window column widens to the longest name.
- `skills/moodreel/references/distill/remaking.md`: "One take in 3D", from remaking a 64 s voxel-world film (mean
  window score 0.53 to 0.59 in seven passes): phases instead of cuts, the camera and subject placed by the size in
  frame, keys that move their neighbours' windows, frames between keys, growth shaders and the shadow pass
  (`customDepthMaterial`), footprints of instances not yet grown, a daytime fill for walls, one schedule for a story's
  counts.

## Unreleased: the distilled packs in the repository

- `styles/README.md` is the one index of every style: the distilled packs are listed in their categories beside
  the imported lemo-opuscar styles (which stay where they are), with a Source column. Both
  `scripts/import_lemo_styles.py` and `scripts/packs.py export` write it; `packs/` folders take the library's eleven
  categories.
- `packs/`: Signal Plates (graphic and type) and ASCII Glitch Launch (information and keynote), each a complete pack
  in the layout the tools read, with a README that sorts its contents by kind (rules, evidence, the style's own
  modules, measured tokens, shared kit, fonts, demo source); `packs/README.md` lists them by the library's categories.
  Demo films and kit/vendor stay out (rebuilt from source; GitHub refuses files over 100 MB).
- `scripts/packs.py export|install`: the library's packs into `packs/<category>/<slug>/` and back, registering them,
  deleting nothing (an installed pack keeps its rendered demo.mp4).

## Unreleased: remakes measured shot by shot

- `moodreel probe <reference> --at t1,t2 [--against <remake>]`: a shot's numbers off full-size frames, the
  reference's beside a remake's (a video, or a film folder rendered as stills): mean colour, lit share and the box the
  light fills, detail, whether the grain holds still, the period, phase and strength of a cell grid, and the angle,
  length and width of a bar. `--region`, `--lit`, `--sheet` (a contact sheet, reference above remake), `--json`.
- `moodreel probe` also reads the light as 16 x 9 cells of grey (a vignette, an ellipse of light, a ground to draw
  back), the strength and phase of a 4 px scan-line rhythm, and a 3 x 3 optical-flow grid with where a turn's
  horizontal speed crosses zero.
- `moodreel probe --region` round a line of type reads its weight: the ink's box and height, the stroke width and
  their ratio.
- `moodreel compare` reads each window's grain (the least change between neighbouring frames) and says when a
  remake's grain boils where the reference's holds still: it reads as motion going another way.
- The skill: `references/distill/remaking.md`, the remake loop (cut to the frame, score, probe, fix the lowest
  window) and what it fixed on a 16 s ASCII-glitch teaser: a cylinder camera fitted to measured cards, particles
  matched on lit share, a frame of cells read for its grid and glyph ramp, a slow turn read every tenth of a second,
  a fixed grain.

## Unreleased: a film's own score, sung

- `moodreel sync` reads frame rates ffprobe prints with a trailing field (`60/1,` for a stream with side data).
- `moodreel pack` reads the demo for what films in the style need: its frame rate (`demo/film.json`), `3d` when the
  style's kit or demo draws with kit/gl.js or kit/three.js (a new film then gets three.js), `music-led` when the demo
  is cut to its own score (a new film then starts with one). It no longer copies the demo's renders (its delivered
  .mp4 and out/) into the pack: `demo.mp4` is the film.
- `moodreel film new` takes the style's frame rate unless `--fps` says otherwise, and lists the typefaces a style ships
  in `kit/fonts` (with their OFL.txt) in the film's CREDITS.
- `moodreel score`: a section can write its lead out (`"melody"`: notes by bar, beat, length and chord tone), and a
  note may carry a word: the timeline lists the words and lines as sung, `lyrics.json` holds them, and a score with a
  band writes `music-data.js` for kit/music.js itself, the beats, bars and drum hits exactly as written (analysing the
  rendered synth track read it at half tempo, a beat off).
- `moodreel sketch` no longer rewrites the project's kit: tokens and motion set by the director at gate 1 stay.
- `moodreel motion-check`: when the references stagger different groups differently, a film's stagger passes if it
  matches any of them (it used to be compared with the upper one only).
- `kit/gl.js` post: `edge: 1` shows black where a shake or whip pulls the picture in from outside the frame, instead
  of stretching its border across it.

## Unreleased: beat-sync fingerprints and tracked cameras

Both checked against the source of pdoom-video, whose plates' own post settings and cameras were recorded frame by
frame as the ground truth ([docs/research/VISION-TO-CODE.md](docs/research/VISION-TO-CODE.md) §5-6).

- `moodreel sync <video>`: what the picture does after each kind of musical event (beat, downbeat, kick, snare, hat,
  vocal, sung word, line): its cuts, motion energy, zoom rate, shake and flashes, averaged around the events with the
  peak, latency, half-life and z against chance; where cuts, surges, punches and flashes land and how far a cut leads a
  line. Written as a recipe with `kit/music.js` settings. `--against` lists what a remake misses, adds, sizes or times
  differently, with a similarity. On the source: 16 of 17 visible plate changes, shake to a frame at 0.94 of its size;
  a remake built from the source's plates scores 0.969, one drawn from stills 0.716, for the reasons it names.
- `moodreel pose <video> --track t0,t1 --at t --points ...`: the camera through a whole shot, tracking the rectangle
  read on one frame (LK with a forward-backward check, RANSAC homography, reseeding) and solving each frame;
  `--module cam.js` exports `cameraAt(t)`. On the source: pitch within 3.5 deg, yaw 4.2, roll 1.0, distance 0.8 % with
  the lens fixed.
- `moodreel pose --up wall|floor` gives the camera in the rectangle's world (position, forward, up, pitch, yaw, roll as
  three.js's `rotateZ`); `--fov shape` solves the lens from the rectangle's known aspect.
- A blind rebuild of one plate with the tracked camera: motion direction 0.15 to 0.48, structure 0.41 to 0.48; the
  score holds at 0.69 because detail (0.68x) is now what's missing.
- skills: `reading-shots.md` gains the sync and tracking steps and what they can't read.

## Unreleased: reading shots as code

Learned by setting a remake drawn from stills beside the source code of the same film
([docs/research/VISION-TO-CODE.md](docs/research/VISION-TO-CODE.md)): reading by eye ran darker (0.82 of the light),
more saturated (1.25x the accent), sparser (0.79x the line), with less glow (0.63x), slower (0.63x), and moved in
directions unrelated to the reference; it also missed which technique a shot needs.

- `moodreel dossier <video>`: each shot read as code. Motion from the flow of the picture's own lines (pan, zoom, roll,
  spin, surges, a perspective fit for a 3D camera, the frame-by-frame track and its chart), linework at 1280 wide
  (share of line, width, hatching, orientations), finish (glow, colour fringe, grain), colour, and technique hints
  calibrated against the source (hatching 4 of 9 plates found, no false alarms; 3D camera 6 of 10, 1 false of 12).
- `moodreel pose <frame>`: the 3D camera from a rectangle in the picture (pitch, yaw, roll, distance, field of view,
  the rectangle's aspect), with `--grid` to read corners off a frame.
- `moodreel measure` reads every video reference's shots and adds "Shots read as code" to MEASURE.md: which techniques
  the style needs and its camera vocabulary.
- skills: `references/distill/reading-shots.md`, what each hint means, what a picture usually is in code, and the
  rebuild loop; SKILL.md and the distill guides point to it.
- A blind rebuild of one plate from the video alone, with these tools, rose from the stills-built 0.61 to 0.69
  (`moodreel compare`); the source scores 0.94.

## Unreleased: remakes that match

A remake whose stills matched still moved wrong: shot by shot, its optical flow agreed with the reference's at a median
of 0.1 and ran at 0.6 of its speed. See [docs/GPU.md](docs/GPU.md).

- `moodreel compare <reference> <remake>`: window by window (the reference's own shots by default), structure (SSIM),
  detail, tone, motion direction (optical flow, cell by cell) and speed, the worst windows first with what is wrong.
- `kit/gl.js`: a GPU layer for pages. Full-screen shader passes into HDR targets (several outputs for a G-buffer),
  Canvas layers as textures, tens of thousands of anti-aliased hairlines a frame (2D or 3D), a GLSL library (noise,
  signed distances, smooth union, engraving hatch, a heat ramp) and a film post (bloom pyramid, halation, chromatic
  fringe, tone shoulder, vignette). Adapted from pdoom-video's engine (MIT).
- `kit/outline.js`: glyph outlines from TrueType files (simple and composite glyphs), for type broken into strokes or
  particles. `kit/anim.js`: pulse, spring, keyframes, frame-stable seeds, paths walked by length.
- `stage({ faces, prepare })`: font files registered by family name; a step after fonts and images load and before the
  first frame, for what measures text.
- `moodreel music` keeps an aligner's syllable timings, and `kit/music.js` `progress` follows them.
- `film deliver` brings three.js for a film that uses `kit/gl.js`.

## Unreleased: films that follow their song

Learned from the source of [mexicat/pdoom-video](https://github.com/mexicat/pdoom-video) (MIT) while remaking it shot by
shot: a music video lands on its song because every motion is computed from the song's data, not timed by hand. See
[docs/MUSIC-SYNC.md](docs/MUSIC-SYNC.md).

- `moodreel music`: a song as data (beat grid fitted over the whole song, bars from the backbeat, kick, snare and hat
  hits, 100 fps envelopes, word-level lyrics from any aligner) or another tool's analysis imported, written as
  `music-data.js`. On pdoom-video's song against its stem-separated data: 132.002 BPM (132.007), every beat within 15 ms,
  every bar right, kicks found with recall 0.88 and precision 0.97, snares 0.89 and 0.83.
- `kit/music.js`: drum hits, envelopes, a camera clock that surges on the beat, words looked up by text at the time they
  are sung, the word slam, the letter pop.
- Motion blur: `render.mjs --samples N --shutter s` and `stage({ finish })`: each frame the average of sub-frames over
  the shutter, finish run once on the result.
- `kit/texture.js`: `bloom`, `halation` and `aberrate` for a finish.
- `NOTICE`: the MIT notice for what is adapted from pdoom-video.
- `render.mjs --from s --to s`: render part of a film.
- `sfx.json`: a film's sound effects at seconds (a film cut to a song has its events in seconds, not bars), panned,
  rendered by `moodreel/score/sfx.py` and mixed under the music by `film deliver` before the loudness pass. Thirteen
  new foley sounds: slam, key, glitch, tear, stamp, crackle, boom, tick, rewind, swish, click, zap, thud.
- `film.json` `"motion_blur": {"samples", "shutter"}`: `film deliver` renders with motion blur.
- Fixed: a mix a little longer than the film came out of the loudness pass 0.1 s short (loudnorm's timestamps ran
  ahead of its samples), so the film lost its last six frames at 60 fps and the fade-out began early.

## v0.1.0: the MVP (2026-10-24, pre-alpha)

The whole design in [docs/MVP-DESIGN.md](docs/MVP-DESIGN.md) is built: milestones W1-W6 and every V1 item.

**Distil a style** from style-consistent pictures and code-made videos: `intake` (normalised references, a unity
check), `measure` (palette and colour roles, surface, layout, type, motion grammar, rhythm, counters, loops and
particles, a beat grid, pixel art, brush marks, CSD style embeddings), `frame-check` and `motion-check`, `kit` and
`scaffold`, `sketch`, and `pack` into the style library.

**Make films** in any of the 59 library styles or your own: `film new | check | deliver`, a kit of drawing primitives
(stage, eases, texture, type, pixel art, brushwork, three.js 3D, footage), a score written first (`score.json`,
synthesised or sampled instruments, cues the picture lands on), narration (`voice`), real material with its source and
licence (`media`), variants, and export to HyperFrames or Remotion. A puppeteer renderer that makes every frame
bit-identical, run to run.

**Measured against the plan's acceptance lines (§8):**

| Layer | Target | Result |
|---|---|---|
| Motion measurement | recall ≥ 0.9, t50 within a frame ≥ 0.85, direction ≥ 0.8, eases named wrongly ≤ 5 % | clean 0.96 / 0.853 / 0.958 / 0 %; stress 0.919 / 0.868 / 0.824 / 0 % |
| Round trip (5 library styles) | the measured sections hold | 23 of 25 |
| Blind distillation (5 styles) | ≥ 8 of 11 sections judged the same | 5 of 5 pass (10, 8, 8, 8, 10) |
| Style frames | ≥ 70 % through gate 2 in two rounds, frame-check agreeing with people | not run: needs human judgement |
| End to end | 3 topics in one style, ≥ 2 judged the same style blind | not run |

**Still to do, with the user:** calibrate the measurements on real reference sets (the plan's W2 and W3 asked for one
or two), run the two human-judged evaluations above, and settle the plan's open questions (§14: default aspect,
reference sources, the first real reference set, which agents to support). The repository is private.

**Examples:** eleven films, in [examples/](examples/README.md): five for the round trip, five for the later
capabilities (score, pixel art, brushwork, 3D, footage) and one played by the sampled band.

**Optional downloads**, each asked for by name: `moodreel csd setup` (the CSD weights, CC BY 4.0, 2.4 GB fetched, 0.6 GB
kept) and `moodreel samples fetch` (272 MB of CC0 instrument recordings). Remotion is not a dependency; an exported
project installs it, under Remotion's own licence.
