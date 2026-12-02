# Ledger — Telemetry Specimen (视觉遥测标本)

> Thin-evidence caveat: All observed measurements come from 1 reference video (`vid01`, `1920x1080`, `15.0 fps`, `2.067 s`, 31 frames). Rules carry ranges rather than rigid points; additional references in this style can widen or refine them.

| value | used in | basis | source |
|---|---|---|---|
| size `1920×1080` | header, `tokens` | observed | `study/MEASURE.md` default size (`vid01`, `1920x1080`) |
| ground `#060706` (`L* 1.8`, `78.0%` area) | §1, §2, §3, §9, §11, `tokens PALETTE.ground` | observed | `study/measure/palette.json` `roles.ground` & `colors[0]` |
| neutral dark `#323334` (`6.2%`) | §1, §2, §3, `tokens` | observed | `study/measure/palette.json` `colors[1]` |
| neutral mid `#535455` (`4.4%`) | §1, §3, `tokens` | observed | `study/measure/palette.json` `colors[2]` |
| neutral light `#848888` (`1.5%`) | §1, §2, §3, `tokens` | observed | `study/measure/palette.json` `colors[6]` |
| warm emitter ink `#e9ab89` (`1.0%`, contrast `10.23:1`) | §3, `tokens PALETTE.ink` | observed / derived | `study/measure/palette.json` `roles.ink`, `roles.ink_contrast` |
| warm rim `#cf6b4d` (`0.15%`) | §3, `tokens` | observed | `study/measure/palette.json` `colors[10]` |
| crimson accent `#a61b3e` (`0.23%`) | §3, `tokens PALETTE.accent` | observed | `study/measure/palette.json` `roles.accent` |
| deep crimson `#571422` (`1.15%`) | §3, `tokens` | observed | `study/measure/palette.json` `colors[7]` |
| phosphor emerald ramp `#082412` (`3.0%`), `#1a5333` (`2.8%`), `#549877` (`2.0%`) | §3, `tokens` | observed | `study/measure/palette.json` `colors[3..5]` |
| neutral area `90%` (`85%–92%` rule), saturated area `7.3%` (`~5%–12%` rule), mean chroma `3.4` | §1, §3 | observed | `study/measure/palette.json` `structure` |
| content coverage `20%` (`15%–35%` rule), centroid `[0.491, 0.543]`, blocks `1.0`, symmetry `0.624` | §1, §6 | observed | `study/measure/layout.json` |
| margins `L 24% R 21% T 16% B 14%` (`14%–25%` rule), min margin `6%` | §1, §6 | observed | `study/measure/layout.json` `margins`, `min_margin` |
| grain `1.08 levels` (`~1.0–1.5`, `0.014` kit amount) | §1, §2, §10, `tokens TEXTURE.grain` | observed / derived | `study/measure/texture.json` `grain` (`0.09–1.44` range) |
| vignette `0.864` (`0.6–1.0` range) | §1, §2, §10, `tokens TEXTURE.vignette` | observed | `study/measure/texture.json` `vignette` |
| edge sharpness `0.340` | §1 | observed | `study/measure/texture.json` `edge_sharpness` |
| scanline period `2.27 px` at 720p (`~3.4–3.5 px` at 1080p, `25%` of shots) | §1, §2 | observed / derived | `study/measure/texture.json` `scanlines`, FFT probe on `f_25..f_31` (`3.4–4.2 px` at 1080p) |
| contour band period `~18–24 px` at 1080p | §2 | observed | FFT probe on `f_25..f_31` (`18.5`, `20.8`, `23.8 px`) |
| bloom glow `0.322` (`0.319–0.333`) | §1, §2 | observed | `dossier/DOSSIER.md` (`0_0` glow `0.3332`, `1_0` glow `0.319`) |
| typeface Inter (300/400) & JetBrains Mono (500) | §4, `tokens TYPE` | inferred | `study/evidence/type-lines.jpg` (clean grotesque `WxH` / `x: y:` + crisp monospace HUD badges; OFL) |
| type tiers: title `8.2%` (`7.0%–9.0%`), body `4.6%` (`3.5%–5.0%`), ratio `1.78×`, micro `1.0%–2.2%` | §4, `tokens TYPE` | observed | `study/measure/type.json` `tiers`, `title_to_body`, `weight_title` (`300`), `weight_overall` (`400`) |
| subtitle hold `≥ max(1.8 s, CJK/4.5 + other/15 + 1.5 s)` | §4 | inferred | Moodreel reading-time standard (`writing-style-md.md`) |
| frame rate `15 fps` (`15–24 fps` rule, `12–15 Hz` CV step) | §1, §5, `motion.js` | observed / inferred | `ffprobe` on `vid01` (`15/1 fps`, 31 frames) |
| surges `2.92–3.98×` median speed, median speed `185 px/s` at 1920w | §1, §5 | observed | `dossier/DOSSIER.md` (`2.92`, `3.98`; `197.0`, `172.6 px/s`) |
| move duration `0.47–0.77 s` (`0.45–0.75 s` rule, median `0.53 s`), exit `0.60 s` (`0.50–0.60 s`) | §5, `motion.js` | observed | `study/measure/motion.json` `grammar` (9 moves, 1 exit) |
| ease-out `power3.out` (`cubic-bezier(0.22, 1, 0.36, 1)`) + hard 0-frame snaps | §5, `motion.js` | inferred | `motion.json` read no dominant ease with confidence; chosen from direct frame inspection of pushes & mode swaps |
| hold median `0.33 s`, shot median `0.53 s`, dissolve `0.13 s` | §5, §6 | observed | `study/measure/motion.json` `shots` (thin: 3 shots) |
| tempo `74.9 BPM` (clarity `1.0`), `50%` cuts on beat vs `17%` chance | §5, §7 | observed | `study/measure/rhythm.json` (thin: 2 cuts) |
| mix loudness `-14 LUFS`, micro-percussion / relay / sub-pulse / silence `0.1–0.3 s` | §7 | inferred | Delivery loudness standard + tactile instrumentation fit to `vid01` (`-7.7 dB` RMS punch) |
| dark-chrome metalness `0.78–0.85`, roughness `0.22–0.28`, glass edge alpha `10%–24%`, contour trough floor `0.40–0.46`, dark box alpha `45%–60%`, stroke `1.0–2.6 px`, min readable `11 px`, `#c8caca` marble highlight | §2, §3, §9 | inferred | Calibrated across Passes 1–5 remake verification (`mean 0.772`, `review-p4` color & detail audit) |
| turntable yaw `8°–45°`, push-in `10%–25%`, angle snap `30°–70°`, framing `55%` W / `70%` H, subtitle safe band `y = 84%–93%`, contrast `≥ 7:1` | §3, §4, §6 | derived / inferred | Measured from `f_01–f_31` coin yaw (`45°→0°`), bust zoom (`~22%`), sphere snap (`~37°`), and `layout.json` |
| variation examples (`8 s` snippet, `20 s` deep dive, `3–5 s` holds, `0.5–1.2 s` teasers, `2.5 s` end hold) | §10, §11 | inferred | Director's range illustrations outside the reference |
| evolved real-pixel CV & 3D contour kit (`kit/cv.js`, `kit/contour.js`): `0.40 s` zero-point silence drop, `15 fps` master demo cadence, `12–15 Hz` stepping, `3.5 px` CRT scanlines, triple signal ramps (`#549877`, `#e9ab89`, `#a61b3e`) | §2, §7, §8, §10, §11 | derived / inferred | Validated in the 20 s multi-scale `TELEMETRY // SPECIMEN` demo (`kit/cv.js`, `kit/contour.js`) |
