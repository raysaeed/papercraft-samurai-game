# Notes for our game projects

What we learned while evaluating this skill (November 2026), kept for when we build games with it. Read this before
installing the skill or running its scripts.

## Status of the review

- Reviewed at upstream version 0.7.0, commit `30e9aaf`. Install the skill pinned to that commit, and read the diff
  of any newer version before updating: each new version is new code from someone we don't know.
- **Reviewed line by line, clean:** all the JavaScript that ships inside a game: `assets/lib/` (paperkit-2d, paperkit-3d,
  paper-motion, paper-sound, paper-life), both templates (`templates/popup-3d/`, `templates/popup-2d/`) and
  `assets/examples/`. No network requests except three.js 0.187.0 from cdn.jsdelivr.net, no storage, no `eval` or
  dynamically built code, nothing sent anywhere.
- **Not reviewed yet:** `assets/lib/paper-music.js` (~460 lines), the Python scripts (~3,750 lines: capture.py,
  measure.py, extract_cutouts.py, ab_sheet.py, paper_textures.py, tests) and the markdown the agent follows
  (SKILL.md and references/, ~6,400 lines: check for instructions that tell the agent to download, run or send
  things). A quick pattern scan of the Python found nothing alarming: capture.py only serves on 127.0.0.1, runs
  ffmpeg / ffprobe and deletes only its own frame files. Finish the review before running the scripts on a personal
  machine; until then run them in a disposable environment (a cloud session or a VM).
- Tests at that commit: `node tests/unit.mjs` 17/17 pass, `python tests/cutouts.py` 28/28 pass. `tests/browser.py`
  was not run to the end (it needs the capture.py fix below on a machine without a GPU).

## Running the 3D scenes on a machine without a GPU

A cloud session has no GPU and, in our environment, its network blocked cdn.jsdelivr.net.

- **three.js from npm instead of the CDN:** `npm pack three@0.187.0`, unpack it, copy `package/build/three.module.js`
  and `package/build/three.core.js` next to the project, and point the page's import map at the copy
  (`"three": "/three.module.js"`).
- **Software WebGL:** launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader`. The countryside
  example builds in ~5-6 s; each drawn frame then takes ~2.5 s at 1600x900.
- **Waiting for the page:** check `window.__papercraft.ready` on a timer (Playwright: `polling=250` / `polling: 2000`),
  never once per animation frame with a short timeout. That was the bug in capture.py (fixed here, see below).
- **Capturing:** `__papercraft.restart(); __papercraft.step(3.2)` then screenshot: the fixed clock gives the same
  frame every time, however slow the machine.
- Python Playwright: install the version matching the preinstalled browser (`pip install playwright==1.63.0`) and
  set `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`; never run `playwright install`.
- The 2D template needs no WebGL and no three.js: it builds in ~4 s anywhere.

## capture.py fix

`scripts/capture.py` waited for the page with `wait_for_function(..., timeout=300)`, which Playwright polls once per
animation frame. With 2.5 s frames the check never ran inside its 0.3 s window, so after 5 minutes the script
reported "the page never became ready", although the page had built in seconds. Changed to
`polling=250, timeout=3000`. On a normal computer with a GPU the old code worked, which is why upstream hadn't hit it.
Worth reporting to the author (github.com/xikhar/papercraft).

## Running it safely on the Mac (M1)

- To look at the templates: Python's own web server and a Guest browser window. Nothing third-party runs outside
  the browser sandbox:
  `python3 -m http.server 8000 --bind 127.0.0.1 -d skills/papercraft/assets`, then open
  `http://localhost:8000/templates/popup-3d/`.
- To run the scripts before the review is finished: a macOS VM (UTM, Tart, VirtualBuddy; they get a virtual GPU).
  Not Docker: containers on a Mac get no GPU.
- Plan for game work: finish the review, install the skill pinned to the reviewed commit, build on the Mac (3D runs on
  its GPU). The JavaScript in `assets/lib/` gets copied into each game and ships to players: treat it as our code.

## Showcase

A live page running the templates (3D world with day / golden / dusk / night light, the structure sampler, the 2D
version, 16:9 / 9:16 / 1:1 frames): https://claude.ai/artifact/KdGs5TvMBpfpYKya2SQDUA (private to its owner).

## What the skill is good for

- 3D games and walkable worlds (three.js): the most complete path. A hero is a small 3D paper model; worlds are built
  from cards, slotted crosses, box and prism folds, stacks and built decks; WalkField handles what the hero walks on.
- 2D games (Canvas): the same top-down pop-up look, lighter. Needs a walking hero; no scripted camera; video without sound.
- Paper UI for menus, HUDs and websites: `references/paper-ui.md`.
- Films and Reels: capture.py renders MP4s at platform sizes with the paper sounds and the felt-piano score.
- Game engines (Godot, Unity, Unreal, Blender): `references/engines.md`, marked untested by the author.
