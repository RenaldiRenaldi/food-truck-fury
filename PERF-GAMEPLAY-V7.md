# Food-Truck Fury Slice 1 — V7 performance & gameplay evidence

Measured on 8 Dec 2026 in headless Chromium Canvas2D on the shared VM. Frame-time captures ran the actual title-to-match path, warmed 3.5 s, then sampled 8 s without screenshots, readback, or subsystem hooks. Two interleaved before/after samples were taken per viewport. FPS columns are 1000 divided by the corresponding frame-time percentile. The host was shared (load average 2.96, 2.49, 2.15 at one recorded sample); this explains some tails. These results describe this host, not a physical phone or a guaranteed device rate.

## Performance cause and change

The dominant repeat cost was re-rasterizing the detailed market plus the crowd into one offscreen canvas. At 1024 CSS pixels, baseline `drawStage` averaged 20.83 ms/frame (p95 54.7 ms); the underlying `paintStage` averaged 4.84 ms each time it ran, with crowd another 0.70 ms/update. Stage drawing happened every frame even though most market geometry changed only slightly. Canvas `shadowBlur` also added measurable work on a diagnostic paint: median 20.55 ms with shadows versus 17.0 ms when shadow blur was suppressed (12 paired warm samples; diagnostic readback excluded from FPS runs). Two stage gradients were created per paint. HUD gradients remain live: `drawMeters` averaged 4.79 ms before and 2.05 ms after at 1024. Fighters averaged 1.53 ms per drawn character before and 0.95 ms after; idle poses were already cached. Simulation averaged 0.03–0.06 ms/frame, and idle particle drawing was below 0.01 ms/frame. There was no material idle particle load to cut.

V7 caches the static market raster until the screen class, locale, or quality tier changes, and draws all 39 animated crowd members on a separate 24 Hz/12 Hz surface. It also caches character paths and HUD portraits. The market and crowd retain their approved shapes, colors, and count. The small background parallax, lantern motion, and steam are frozen within the static raster; the crowd and fighters continue animating. No crowd reduction or particle quality cut was needed. Automatic quality now uses a smoothed frame-rate signal and slower recovery hysteresis, with explicit Low active on the first frame.

At 1024, `drawStage` fell to 2.27 ms/frame on average (p95 8.4 ms), crowd cost 0.85 ms per refresh, character draw 0.95 ms/character, HUD 2.05 ms, simulation 0.06 ms, and idle particles 0.003 ms. Whole `renderScreen` averaged 6.44 ms (p95 19.7 ms). At 512, corresponding averages were 1.75, 0.66, 0.76 per character, 1.31, 0.05, and 0.002 ms; at 390 they were 1.91, 0.69, 0.84 per character, 1.74, 0.05, and 0.004 ms. These are wrapped subsystem costs, so overlapping caller/callee timings must not be added together.

## Frame-time results

Each cell gives the two independent samples as `median FPS / p95 FPS (p50 ms / p95 ms)`. p95 FPS uses reciprocal p95 frame time, so it reflects slow-tail performance.

| Viewport | Before A | Before B | V7 A | V7 B |
|---|---:|---:|---:|---:|
| 1024 × 576 | 30.0 / 15.0 (33.3 / 66.7 ms) | 30.0 / 10.0 (33.3 / 100.0 ms) | 59.9 / 59.5 (16.7 / 16.8 ms) | 59.9 / 59.5 (16.7 / 16.8 ms) |
| 512 × 288 | 59.9 / 29.9 (16.7 / 33.4 ms) | 59.9 / 29.9 (16.7 / 33.4 ms) | 59.9 / 59.5 (16.7 / 16.8 ms) | 59.9 / 20.0 (16.7 / 50.0 ms) |
| 390 × 219 | 59.9 / 29.9 (16.7 / 33.4 ms) | 30.0 / 15.0 (33.3 / 66.8 ms) | 59.9 / 59.5 (16.7 / 16.8 ms) | 59.9 / 59.5 (16.7 / 16.8 ms) |

All six V7 samples clear the requested median ≥45 FPS gate. At 512, one V7 sample had a 50 ms p95 (20 FPS at p95); the paired V7 sample was 16.8 ms. The shared host was noisy, so the median gate is met while the 512 tail is not stable across the two captures. `qa/v7-performance-results.json` retains the raw samples and host note; `qa/v7-before.json` and `qa/v7-after.json` retain the diagnostic subsystem profiles.

## Damage, rounds, and AI

HP remains Titan 1100 and Ronin 950. Damage values in the baseline were Titan Light 4 / Heavy 12, Ronin Light 3 / Heavy 8. At those values, the measured isolated hits-to-KO were Titan 238 Light or 80 Heavy against 950 HP, and Ronin 367 Light or 138 Heavy against 1100 HP. Baseline active probes timed out at 60 seconds in three of four fighter/difficulty combinations; Titan Easy won at 54.2 s.

V7 multiplies connected hit damage by 8, leaving move data and HP unchanged: Titan Light 32 / Heavy 96, Ronin Light 24 / Heavy 64, before combo scaling/punish. Isolated KO counts become 30/10 for Titan and 46/18 for Ronin. The active fixed-step probe ended in KO in all four Easy/Normal fighter combinations: Titan Easy 7.0 s, Ronin Easy 24.7 s, Titan Normal 8.1 s, Ronin Normal 17.9 s. These are scripted active probes, not broad human balance evidence. The multiplier is large and matches are markedly faster; a human balance playtest is still needed before calling the tuning final.

AI continues to decide from delayed observations (24 frames Easy, 15 Normal), and its anti-spam read uses the delayed observed action. It approaches, attacks, blocks, and uses meter; active Easy/Normal probes produced KO rather than timeout. The fixed probe is not enough to establish human fairness across many bouts. Mode tests cover Easy, Normal, training dummies, Arcade, Vs CPU and Local 2P, plus win/loss and rematch routes.

## Input, movement, and hit feedback

The edge probe measured keydown-to-action dispatch at 0–1.7 ms for Light, Heavy, Throw, Special, EX, Super, Dash, Jump, and P2 numpad actions. These actions start in the key event handler; movement remains held until keyup. P1 remains A/D move, W jump, S block, J Light, K Heavy, H Throw, L Special, Shift+L EX, U Super, Space Dash. P2 remains arrows move/jump/block, Numpad1 Light, Numpad2 Heavy, Numpad3 Special, Numpad5 Throw, Numpad7 EX, Enter Super, Numpad0 Dash. Direction + Special selects Special 2; neutral Special selects Special 1.

Dash now covers its 260-unit distance over 11 simulation frames (about 183 ms at 60 Hz); the measured fixed-step trace advanced at most 23.7 units per frame. Jump rose smoothly to about 194 units and landed after 33 frames. A real Light contact resolved on frame 5 in the probe and produced 32 damage, 8 frames of hitstop, 35 particles, combo count 1, hurt/connect/knockback cues, and 23 frames of hitstun. The input suite also exercises hit/block/throw/EX, pause releases, and real match win/loss/rematch flows.

| Action | P1 keyboard | P2 keyboard | Touch | Test |
|---|---|---|---|---|
| Move | A / D | ← / → | Left joystick | Held movement and joystick+attack multitouch passed |
| Jump | W | ↑ | JUMP button or stick up | Jump and landing cues passed |
| Block | Hold S | Hold ↓ | Hold BLOCK | Press and release passed |
| Light | J | Numpad1 | LIGHT | Action starts; real contact passed |
| Heavy | K | Numpad2 | HEAVY | Action starts; real contact passed |
| Special 1 / 2 | L neutral / A-D + L | Numpad3 neutral / direction + Numpad3 | SPECIAL neutral / joystick direction | Both specials connected |
| EX Special | Shift + L | Numpad7 | EX | Meter spend and action passed |
| Super / Ultimate | U | Enter | SUPER | Starts at 3 bars; real Super links passed |
| Throw | H | Numpad5 | THROW | Action and unblockable contact passed |
| Dash | Space | Numpad0 | DASH | Smooth 11-frame dash and cue passed |
| Pause | Escape | Escape | PAUSE canvas button | Pause state and resume passed |

## Touch controls

Touch uses a left virtual joystick and a right 3×3 action grid. Each action target measures 56×56 CSS pixels, including Light, Heavy, Throw, Jump, Special, EX, Super, Dash, and held Block. Joystick direction selects Special 2; neutral selects Special 1. The controls use pointer capture and clear on pointerup, pointercancel, lost capture, blur, visibility loss, pause, and round reset. A Chromium CDP two-finger test moved with the joystick while pressing Light; both arrived, and cancellation cleared touch state. All nine touch actions were individually tapped and checked for their corresponding game action. Portrait emulation shows the translated “rotate your phone” overlay. The screenshots are `shots/touch-390-landscape.png` (844×390 landscape phone viewport) and `shots/touch-390-portrait.png` (390×844).

The QA run also checks all keyboard actions one by one. `qa/v7-gameplay-results.json` contains the touch, keyboard, and multi-touch outcomes.

## Combos

Combo cancels require a confirmed hit. Light links into Light up to the existing three-hit auto-chain, then Heavy, Special, and Super are available on hit confirm. Buffered inputs expire after 0.22 seconds. From the sixth hit, the opponent is released with knockback and a 0.6 second escape window; further non-Super hits during that window are ignored. Damage retains the existing 0.9 scaling from hit 5 onward. Combo meter gain is `0.35 + 0.08 × (combo count − 1)`, capped at a +0.40 bonus per hit; connected-hit/throw pitch rises by 5.5% per count (capped at count 13). Existing +10 / +25 coin rewards at 5 / 10 hits remain.

| Fighter route | QA result |
|---|---|
| Titan: J ×3 → K → L (Taco Toss) → U (Super) | Each pre-Super hit linked under hitstun; 5-hit subtotal meter 2.55; counter reached 8 through the three-hit Super; target retained 484.4 HP; opponent was held through Super despite holding away + Block. |
| Ronin: J ×3 → forward + L (Lasso) → U (Inferno Ramen) | Each pre-Super hit linked under hitstun; 4-hit subtotal meter 1.88; counter reached 16 through the 12-hit Super; target retained 770.4 HP; opponent was held through Super despite holding away + Block. |

Both routes were played through actual keyboard events. The route subtotals and results are in `qa/v7-gameplay-results.json`; the escape-window and non-infinite check is in `qa/v7-edge-results.json`.

## Verification and limits

`node --check` passed for `game.js`, `menu-extras.js`, `i18n.js`, and `strings.js`. The existing QA scripts passed on the completed run, including the performance diagnostic gate (1080p median 59.9 FPS), 0 page errors, sound cues, modes, input, touch, win/loss, and rematches. After final touch-reset/layout and quality-smoothing adjustments, edge, combo, input, locale, quality/motion, capture, and performance measurements were rerun; the V7 FPS result is two samples per requested size, with medians ≥59.9 FPS. The complete existing QA suite passed in the first full run. A later rerun log was interrupted when its local server disappeared during the VM restart; its remaining Local 2P full-match check was then run separately and passed both rounds, rematch, and 0 page errors. `qa/v7-checks.txt` records the interrupted rerun plus its recovered targeted checks and the explicit performance gate.

Screenshots: title and arena at 1024 and 512 are `shots/title-1024-v7.png`, `shots/title-512-v7.png`, `shots/arena-1024-v7.png`, and `shots/arena-512-v7.png`. Touch landscape/portrait screenshots are listed above. No visual shape, size, or color was intentionally changed.

No physical iPhone/Android device or human audio/game-feel listening session was available. Thus the measured input dispatch is immediate, and automated gameplay coverage is broad, but “gameplay feels perfect” cannot honestly be claimed without a person playing the build on a real phone and checking the large damage multiplier's balance.
