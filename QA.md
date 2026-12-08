# Slice 1 verification — 8 December 2026

The game is implemented and committed as a playable Slice 1. Automated checks pass on this Linux Chromium host. This report distinguishes browser play, controlled fixtures, visual inspection, and things a headless browser cannot establish. It does not claim universal zero bugs or owner approval.

## Checklist

| Requirement | Result and evidence |
|---|---|
| Static vanilla Canvas, no dependencies/assets/build | Pass. Four runtime files (~120KiB total) (`index.html`, `style.css`, `menu-extras.js`, `game.js`). `file://` boot and fight pass in `qa/menu-storage-results.json`. No runtime fetches, image files or audio files. QA uses host Playwright only. |
| Fast boot, zero errors | Pass on host: latest cold local readiness is recorded in `qa/results.json`, below one second. Every browser suite collected zero page errors. |
| Two fighters and one living stage | Implemented: 1100-HP Titan, 950-HP Ronin, their attacks, second specials, EX, throw, block, jump, dash, three-light chain, meter, damage scaling, punish counter and Critical Art. Living market has depth layers, lit stalls, swaying lanterns, cooking steam and crowd motion. |
| AI Easy/Normal | Implemented 24/15-frame delayed observation, probabilistic block/mistakes, repeated-move and held-block responses. AI reads recorded visible state, not keyboard input. |
| Win, loss, best of three, timeout, rematch | Pass. `qa/played-matches.cjs` used untouched source and real keyboard play: CPU match won 2–0, separate idle-player match lost 0–2, both rematches succeeded. Exact HP/reward logs: `qa/played-results.json`. No injected kills. |
| Local 2P full match | Pass. `qa/local-match.cjs` played two full 60-second timeouts through real next-round/rematch inputs, logged in `qa/local-results.txt`. P2 numpad attack, movement and block/release checked separately. No CPU movement in Local. Cosmetics have zero stat effect in every mode. |
| Local 2P touch detail | Pass in emulation: 1280px touch viewport exposes two independent sets; P1 Heavy/P2 Light invoke their own fighters (`qa/local-touch-results.json`). Below 1100px, Local shows the requested keyboard/wider-screen message. Real simultaneous two-person touch play remains unverified. |
| Full title menu | Pass. FIGHT, 1 PEMAIN, 2 PEMAIN, TOKO, PILIH KARAKTER, PILIH MODE, PENGATURAN, CARA MAIN and REKOR routes work. Only two completed characters appear. All added submenu back buttons work. How-to has keyboard/touch/moves tabs. |
| Settings and records | Pass. Music/SFX volume, mute, quality and calm persist. Records store independent best score/fastest fight time. Perfect score bonus tested. Empty records are honest. |
| Shop buy/change/persistence | Pass. Controlled rewards earn 540 coins, real shop purchase deducts500 and equips Titan. Separate storage test buys both skins, reverts to base, re-equips, reloads, and verifies ownership. Next-fight equipped screenshot saved. No Training or Local rewards. |
| Combat response | Action/contact checks pass for both fighters, directed specials, throw, EX, block, jumping/landing/dash, P2 input and pause-release regression. Hitstop, camera shake, particles, squash, weapon trails, reactions and distinct poses are present. Subjective responsiveness needs a person to play. |
| Two distinct WOW ultimates | Implemented: freeze/zoom, 2–3 wall-frame impact overlay, full-frame burst, aura, 105-particle opening, 110-particle finisher, slow final hit and large names. Titan uses a giant rotating pan/taco feast; Ronin uses an enclosing noodle storm/ramen bowl. Both sequences hit and terminate in browser tests. Gold ready affordances pulse. Calm disables shake/zoom/flash. Human “WOW” verdict remains open. |
| Festive music | Pass for implementation/signal: 148 BPM D-major chiptune, changing four-phrase melody, bass, kick, snare, hats and ornaments; scheduled continuously. Intensity adds energy during Super/K.O. `qa/audio-performance-results.json` measures nonzero music, stronger intense output, max beat-step spacing about101.35ms, and exact zero after mute settles. |
| Every action sounds | All26 cue implementations produce nonzero OfflineAudioContext samples. Real input checks also confirm action dispatch for step/jump/land/dash/light/heavy/special/throw/super; fixtures validate contact/block/reward/purchase paths. The cue list covers UI, footsteps, jump, land, dash, block, hurt, knockback, light, heavy, taco, suplex, spicy, lasso, throw, connect, guard, punish, two super starts, super impact, round, K.O., win, coins and purchase. No recorded voice is included, as requested. |
| Keyboard/touch/pause/resize | Pass in desktop/touch emulation. 390 portrait shows “Putar HP kamu” and stops simulation. 512/1024 landscape fits without horizontal overflow. Touch targets≥56px; pause clears both players' held inputs. |
| 1080p median FPS≥45 | Pass on software-rendered host, low graphics: median frame16.7ms ≈59.9 FPS. Latest sample has long frame-time tails; see JSON. This is not a real-device performance certification. Expensive stage/idle artwork is cached; foreground fighting retains the fixed60Hz simulation. |
| Fresh title+arena captures1024/512 | Pass. Latest four files are `shots/title-1024-v2.png`, `title-512-v2.png`, `arena-1024-v2.png`, `arena-512-v2.png`. Arena capture uses an untouched Training path so the initial separated idle pose can be inspected. Other action shots may intentionally show contact. |
| Mandatory visual nits | Fixed: both full fighters sit outside title menu; title label has a clear gap above FIGHT; arena spawns385/895 and body separation prevents stacking; truck has drawn tacos and a priced MENU; NIGHT MARKET sign moved above fighters; bright cream stalls, saturated facades, populated counters, detailed cel outlines/garments replace the rejected sparse/dark art. |
| Comparison with ref-00 | Personally opened the concept and all four final captures side by side (`shots/comparison-*.jpg`). Final art is much brighter and organized, with readable full fighters and intentional market detail. It remains a simpler, flatter vector interpretation than the richly illustrated concept; it is not claimed to match its illustration fidelity. Owner acceptance is pending. |
| Commit/no deployment | Git commit made after verification. No deployment, submission, new fighter/stage or hotspot multiplayer. No edits to the brief, references or other games. |

## Reproducing checks

Serve this directory at port8765, then run each script with Node:

- `qa/browser-check.cjs`: real boot/input/training + intercepted controlled combat/reward/shop tests.
- `qa/input-check.cjs`: real keys against controlled starting states, score/clear-time regression.
- `qa/menu-storage.cjs`: menu, settings, both skins, offline boot and resizing.
- `qa/review-check.cjs`: independent menu/P2 review route.
- `qa/local-match.cjs`: unchanged-source full timed Local match; takes about125seconds when foreground.
- `qa/played-matches.cjs`: unchanged-source full CPU win/loss matches; several minutes with combat hitstop.
- `qa/mode-check.cjs`: all four mode buttons, Easy/Normal and four dummy starts.
- `qa/local-touch.cjs`: wide-touch Local input emulation.
- `qa/audio-performance.cjs`: bare1080p frame timestamps, real-time music/mute analysis and offline per-cue signal rendering.
- `qa/final-captures.cjs`: fresh title, arena and distinct super captures.

Set `PLAYWRIGHT_PATH` and `CHROME_PATH` for another host (`local-match`/`review-check` also accept `CHROMIUM_PATH`). Fixtures are inserted into network-intercepted test copies; no fixture or gameplay cheats ship in `game.js`. `window.__ftf.snapshot()` only reads state. QA logs identify real routes versus controlled results.

## Remaining limits and specification conflicts

- Human listening, subjective mix/recognizability, actual speaker latency<50ms, “WOW,” and art approval cannot be certified by these headless tests. Audio is synthesized immediately with a2ms scheduling offset, but end-to-end hardware latency was not measured. No real phone, Safari, Firefox or multi-touch hardware was available.
- The brief gives950/1100HP but3–16 normal damage and simultaneously asks for a first win within60seconds. Literal damage/HP are retained: expect timeouts. The measured real-input win used timeout decisions; cinematic hitstop also extends wall-clock round length. The five-fight full ladder's~750-coin target cannot apply to this one-rung slice; a normal two-round win starts at90coins before bonuses. No economy multiplier/extra fighters were invented.
- Supers use multi-second cinematic choreography rather than the brief's universal56–90-frame attack total. This makes the specified3/12-hit spectacle readable, with24f hitstop per hit. Ronin's28 total base damage is reduced by the explicitly requested hit5+ combo scaling.
- At512px, interface text has an11px minimum and longer lines may be condensed to fit. Decorative lettering painted into the stage remains smaller. Touch controls occupy the lower edge; their actual ergonomic comfort needs real-device review.
- Median frame rate passes, but software Chromium still shows occasional50ms frame tails. No claim of uniformly smooth45+ FPS on every device.
- Exact concept-level illustration fidelity and the owner's subjective quality gate remain open. The final deliverable is a functional, much brighter code-drawn Slice1 with explicit evidence, not a claim that every subjective acceptance criterion is proven.

## Visual v3 pass — supersedes v2 visual captures

See `VISUAL-FIX-V3.md` for the item-by-item reference audit and honest fidelity limits. Latest title/arena captures are `shots/*-v3.png`, with four `comparison-*-v3.jpg` side-by-side sheets personally opened at both sizes. V2 files are unchanged. All existing suites rerun; isolated browser-check passes after an initial concurrent timing failure (both raw logs in `qa/v3-checks.txt`). Full CPU win/loss and Local 2P pass, 26 audio cues pass, final isolated median 1080p 16.8ms / p95 66.7ms; preceding performance run failed at median 33.4ms, both logs retained. New build hashes are in `qa/build-manifest.json`. Runtime changes are drawing/layout only; simulation/audio/input source parity recorded in `qa/visual-scope-v3.json`. No deploy or submission.
