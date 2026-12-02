# Telemetry Specimen · 视觉遥测标本

Evidence Films · 实证影像. Distilled with Moodreel on 2026-12-02; install with `python scripts/packs.py install telemetry-specimen`, then `moodreel film new <name> --style telemetry-specimen`.

| Kind · 类别 | Files | What it is |
|---|---|---|
| Rules · 规则 | `STYLE.md` | the style prompt: essence, materials, colour, type, motion, camera, sound, moves, pitfalls, engine, variation |
|  | `DECISIONS.md` | the choices the measurements could not make, approved at gate 1 |
|  | `style.json` | slug, names, size 1920x1080, 15 fps, needs: 3d |
| Evidence · 证据 | `evidence/LEDGER.md` | every number in STYLE.md with its basis (observed, derived, inferred) and source |
|  | `evidence/intake.json` | the references: kind, size, licence source, checksum (the files stay with their owner) |
|  | `evidence/measure/` (9) | frame-check, layout, motion, palette, rhythm, shots, style, texture, type |
| Kit · 代码: the style's own | `kit/contour.js` | 3D-parallax GLSL Rutt-Etra contour interferometer (emerald, amber, ruby) |
| Kit · 代码: the style's own | `kit/cv.js` | Pixel-driven CV blobs, motion diff, feature mesh, and live optical waveforms |
| Kit · 代码: the style's own | `kit/specimen.js` | Reusable darkroom 3D specimen materials, optical chambers, and depth-contour shaders |
| Kit · 代码: the style's own | `kit/telemetry.js` | Reusable 2D screen-space CV / TouchDesigner telemetry overlay primitives |
| Kit · 代码: measured | `kit/tokens.js`, `kit/motion.js` | palette, type tiers, layout, texture; durations, eases, stagger, beat |
| Kit · 代码: shared | `brush.js`, `core.js`, `eases.js`, `music.js`, `pixel.js`, `stage.js`, `text.js`, `texture.js`, `three.js` | the kit every film gets (stage, core, eases, text, texture, ...) |
| Kit · 代码: fonts |  | with `kit/fonts/OFL.txt` |
| Demo · 演示片 | `demo/` | the demo film's source: `CREDITS`, `TREATMENT.md`, `build.sh`, `film.json`, `index.html`, `main.js`, `make_score_20s.py` |
|  | `demo.mp4` | not in the repository: rebuild with `sh demo/build.sh` (it writes `demo.mp4` beside `demo/`) |
|  | `styleframe.jpg` | the style frame approved at gate 2 (frame-check compares films with it) |
