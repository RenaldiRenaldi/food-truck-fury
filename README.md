# Food-Truck Fury — Slice 1

Open `index.html` in a modern browser. This is a static, dependency-free Canvas 2D game: no installation, build, server, downloads, or external assets are needed. Audio starts on the first click/key/tap. For local HTTP testing, run `python3 -m http.server 8765`.

Two playable chefs, one animated Neon Night Market, one-rung Arcade, Easy/Normal Vs CPU, shared-keyboard Local 2P, four Training dummy behaviors, two cosmetic skins, settings, instructions and per-fighter records are included. Nothing is deployed or submitted.

| Action | P1 | P2 (Local) |
|---|---|---|
| Move / jump / hold block | A D / W / S | ← → / ↑ / ↓ |
| Light / Heavy / Special | J / K / L | Num1 / Num2 / Num3 |
| Second special | horizontal direction + L | horizontal direction + Num3 |
| Dash | Space; double-tap A/D | Num0; double-tap arrows |
| Throw | H | Num5 |
| EX special (one meter bar) | Shift + L | Num7 |
| Ultimate (three bars) | U | Enter |
| Pause | Escape | Escape |

Win two of three 60-second rounds. Timeout compares remaining HP percentages; equal percentages award P1. Supers gain a Critical Art bonus below 30% HP. Training starts with full meter, has infinite time, and pays no coins. Local 2P pays no coins and uses base statistics. Touch devices get a landscape joystick and action buttons; Local2P offers two control sets on wide touch screens and an explanatory keyboard/wider-screen message on smaller ones.

The shop sells El Dorado and Neon Ramen for 500 earned coins each. Purchase equips the skin; use BASE LOOK to revert and EQUIP to wear the purchased skin again. Skins change colors and accessories only. Progress and settings live in this browser's localStorage; clearing browser data removes them. Storage-unavailable browsers still play but cannot retain progress.

See [QA.md](QA.md) for verification, evidence and remaining limits. Latest visual captures use `shots/*-v2.png`; `shots/comparison-*.jpg` show them beside the owner's concept. The artwork is all code-drawn and is a simpler vector interpretation of the supplied illustration.

Wide touch screens (at least 1100 CSS px) have independent left/right control sets for Local 2P. Narrower touch screens show the keyboard/wider-screen message.
