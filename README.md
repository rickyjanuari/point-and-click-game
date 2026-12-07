# The Clockmaker's Lantern

An original point and click game in one painted attic scene, built
for the make.fun bounty "Make the best point and click game".

Mira, the clockmaker's apprentice, must wake the great clock before
the night ends. Talk to Bram, gather the lantern oil and the brass
key from the workbench, then oil the clock and wind it — in that
order. Bram remembers what you already did, and his lines change
as the puzzle moves.

## How to play

- Click a hotspot (Bram, the great clock, the workbench) — Mira
  walks there first, then does the thing.
- Click an inventory object to select it, then click the clock to
  use it on the clock.
- Keyboard: `1`/`2`/`3` use the hotspots, `Tab` cycles them,
  `Space`/`Enter` uses the highlighted one, arrow keys walk Mira,
  `R` restarts.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are staged deterministically: `?shot=cover|talk|win&seed=7`
paints the scene the same way every time (`shots.json`).

## Layout

- `game/index.html` — the page
- `game/src/config.js` — tuning, palette, hotspots, dialogue
- `game/src/world.js` — rules: walking, inventory, the oil-then-wind puzzle
- `game/src/render.js` — the painted attic, characters, dialogue + inventory strip
- `game/src/input.js` — mouse + keyboard, hover verbs, cursor
- `game/src/audio.js` — WebAudio chimes (synthesised, no files)
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — boot + fixed-step loop
- `main.ts` — hands the game in (copies game/ + screenshots/, writes dossier.json)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

All art and sound are drawn and synthesised by code in this repo;
nothing is loaded over the network.
