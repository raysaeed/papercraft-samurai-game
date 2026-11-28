# Paper Samurai

A small story game in the papercraft pop-up style (built with the skill in `skills/papercraft/`).

**Stage 1: The Sword Ban.** Autumn, the ninth year of Meiji (1876). A new law forbids anyone but soldiers and police to
carry a sword. The ronin Hayato comes home to his village with his father's katana and must decide, before sundown,
what to do with it. Talk to the constable at the notice board, listen to the village (Okiku at her tea bench, old
Genzō by the paddies, little Taro), then go to the shrine and choose. Three endings.

## Play it

Serve the repository root over http and open `/game/`:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://localhost:8000/game/ in Chrome, Safari or Firefox.

- Arrow keys or WASD: walk
- Space (or Enter): talk; finish the line; next line
- Arrow keys up / down then Space, or 1 / 2 / 3: choose, at the shrine
- R: play again, after an ending

It needs WebGL (any recent computer) and loads three.js from the jsdelivr CDN.

## Files

- `scene.js`: the village (ground, houses, shrine, bridge, trees, people) and the samurai model
- `story.js`: the story (dialogue, tasks, the light through the afternoon, the endings)
- `harness.js`: the papercraft 3D harness from the skill's template, with two options added (`clickFolds`, `walkSpeed`)
- `portraits.js`: the characters' anime-style portraits for the dialogue box (SVG)
- `audio/midnight-reflection.mp3`: the soundtrack
- `index.html`: the page and the styling of the cards and the dialogue box

URL switches for testing: `?skipintro`, `?mood=dusk|night`, `?still` (fixed camera).
