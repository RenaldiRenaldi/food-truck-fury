# Rebuild v10 — fighter rig and animation

Base: `624853f`; the worktree was clean before the v10 work. The v10 build is local only. Pages preview: https://renaldirenaldi.github.io/food-truck-fury/ (not deployed or submitted here).

## Rebuild

`fighterPose` and `paintCharacter` were replaced with a solved articulated rig in `game.js`. The previous single-lean body and frontal limb-chain drawing was replaced with staggered hip anchors, separate hip/chest yaw, a three-segment curved spine, independently placed shoulders, two-bone arms and legs, and an independently oriented head. `solveFighterRig` returns the solved points with `rigVersion: 10`. Diff evidence against base: `git diff 624853f --numstat -- game.js` is 151 insertions / 94 deletions; both the pose solver and renderer were rewritten.

Bone lengths stayed at arms 63 + 61 units and legs 86 + 85 units. The default guard lowers and staggers the base, leans forward, counter-rotates chest and hips, and keeps hands close to the face. Idle uses a 2.4-second breathing pulse. Walk alternates lifted steps and adds bob/weight shift. Kicks chamber the attacking leg; hurt, juggle and KO have spine/head reactions. The old utensils no longer obscure normal fighting guard. No deliberate changes were made to combat timing, damage/scaling, input mappings, modes, translations or ultimate timings/effects.

## QA and performance

The final-source runner is `qa/v10-runner.cjs`; results are in `qa/v10-run-status.json` and `qa/v10-checks.txt`. All runner steps passed against SHA-256 `7eb478015a0b9fa0729644346c22779cd07295d4d0f5de3a47806b5a1c8bff3c`: syntax, all 17 v7 suites, v8 timing negative control and 78 combat probes, v9's 41 probes, v10 negative control and actual rig sweep, cold live input, bare FPS, capture generation, and image gate. The run found zero browser page errors. The rig sweep covered 4,039 poses, 32,312 bones and 1,944 renderer-observed frames; it reported 75,194 assertions and knee flex values 70.09°–166.35°. This finite numeric range does not establish natural-looking animation; the visual review below found remaining rigid poses.

Cold start and actual movement/jab passed at 1024×576, 512×288, 390×219 and 844×390; the last is a viewport smoke, not a physical phone test. The bare high-quality measurement (`qa/v10-performance-results.json`) reports median 59.88 FPS in all four viewports. p95 FPS was 30.03 at 1024, 59.52 at 512, 59.88 at 390 and 59.52 at 844. Thus the requested median threshold passed, but the 1024 p95 has a substantial frame-time tail; these headless host results do not prove real-device performance.

The final atlas has 20 poses per fighter at 1024, 512 and 390 widths, plus three arena sizes, three touch sizes, and live shots at all four requested viewports. `qa/v10-images.py` confirms 126 pose/arena/touch files and source/state receipts. All ten comparison sheets below were regenerated at the final source hash and opened for review.

The film `shots/fight-v10.mp4` is H.264, 1280×720, 60/1 fps, 900 frames (15 seconds). `qa/v10-film-results.json` records the actual local-combat string, launch/juggle, Critical Art and KO states with no page errors. I extracted and opened `shots/fight-v10-review-2s.png` and `shots/fight-v10-review-8s.png`; they show live fight and Critical Art without the earlier callout banner obscuring the scene. The 8s Critical Art is partially obscured by its retained cinematic fire/title effects, as designed. The take is a deterministic local staged simulation, not a human-play or audio review.

## Side-by-side review

| Sheet | Visual assessment |
| --- | --- |
| `shots/compare-stance-titan-v10.png` | Lower, staggered and visibly more bent than v9. The torso is hunched, and the guard bunches across the face; this is a low pose but not a convincing Tekken brawler guard. |
| `shots/compare-stance-ronin-v10.png` | Compact with raised hands and bent knees, but the guard crosses the face and the torso remains angular. The Steve-like close guard and rushdown energy are weak. |
| `shots/compare-idle-v10.png` | The still is nearly identical to stance; code varies chest/pelvis and guard across the 2.4-second loop. A still sheet cannot prove the loop feels natural. |
| `shots/compare-walk-v10.png` | One foot is lifted and the pelvis bobs, but the silhouette remains stiff beside Tekken 3's weight shift. Step follow-through/cadence still look weak. |
| `shots/compare-jab-v10.png` | The jab reaches forward and the other hand stays close to guard. Elbow and torso remain angular; the punch lacks a convincing shoulder/hip coil. |
| `shots/compare-cross-v10.png` | Loaded lean and counter-rotation are visible, but the straight segmented arms and compact torso still read as a rigid cartoon pose rather than Steve's coiled cross. |
| `shots/compare-roundhouse-v10.png` | The kick has a bent-knee preparation and turned leg. Support leg and torso stay stiff; the kick does not have Tekken's strong hip swing. |
| `shots/compare-launcher-v10.png` | This named launcher frame does not sell a whole-body launch; the upright torso and support pose look weak. Fails the requested visual bar. |
| `shots/compare-juggle-v10.png` | The fighter is inverted and limbs are articulated, but the knees/torso do not curl enough and the pose reads awkwardly, not like a controlled Tekken juggle. |
| `shots/compare-ko-v10.png` | The body is horizontal and bent, but the fallen silhouette is rough and not a polished fighting-game KO. The supplied reference set has no KO image, so the airborne reaction is only a structural comparison. |

## Honest verdict

This is a real rig and renderer rebuild, not a proportion-only pass. It addresses the old crab-like symmetrical feet and adds separate hips/chest, spine/head reactions, guard hands, kick chamber, and non-upright juggle/KO placement. The visual bar requested by Rey is still not met: Titan and Ronin stances remain frontal/angular, walking is stiff, punches lack a convincing torso coil, the launcher reads weakly, and the juggle/KO silhouettes are awkward. It is not 100% Tekken and should not be presented as such. Several hard visual requirements therefore remain open despite the automated geometry/action probes passing.

## Final artifacts

The final test artifacts and captures are source-hash aligned at `0ba1cc898a19f1cd24dc8d1b6687eac759b41091264a93bf89e10b325906b3a8`. This report intentionally records the unmet visual bar and the 1024 p95 limitation. No OpenGame deploy/submit was performed. Commit and clean-tree confirmation are recorded in the coordinator handoff.

## Preview Pages terverifikasi (koordinator)

Implementasi commit `0315d8e` sudah didorong ke `origin/main`. Pada 2026-12-09 ~05:08 WIB, `index.html` dan `game.js` publik sama-sama HTTP **200**. SHA-256 `game.js` remote cocok byte-for-byte dengan lokal: `0ba1cc898a19f1cd24dc8d1b6687eac759b41091264a93bf89e10b325906b3a8`. Bukti mesin: `qa/v10-pages-results.json`. Commit ini hanya menambahkan receipt; kode game tetap sama. Tidak ada deploy/submit OpenGame. CATATAN JUJUR: gerbang visual §7-8 belum lolos penuh (lihat verdict di atas) — pass perbaikan v10-fix diluncurkan setelah deploy ini.
