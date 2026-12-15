# Lantern Twins — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Anggit98tkj/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Anggit98tkj/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Bounty page: https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

Six illustrated twin scenes — a harbor at dawn, a lantern night market, an
observatory hill, a greenhouse morning, a snowy village, and a desert
caravan — each painted procedurally on canvas and hiding 7 to 10
differences between the original and its twin. Ring every difference on
both pictures before the lantern timer burns down.

## How to play

- Click a difference in either picture; a gold ring marks it on the
  original and a teal ring on the twin. The medallion between the pictures
  counts how many differences remain, and the lantern dots below track
  your progress.
- Hover a picture and a brass magnifying loupe follows your mouse at
  double size for studying small details.
- Keyboard: arrows or WASD move a crosshair mirrored on both pictures,
  Enter or Space marks it, H asks for a hint, P pauses, M mutes, and
  1 to 6 pick a scene from the menu.
- Finds in a row build a combo worth more points each time, and from a
  x4 combo, combo fever pays a bonus on every find. A wrong click costs
  lantern time and breaks the combo. A hint makes a lantern glow near one
  hidden difference for 50 points.
- Three difficulties (Relaxed, Classic, Sharp Eyes) trade time, hints and
  mistake penalties against score. Clearing a scene earns up to three
  stars, saved between visits.

## Run it

The game is static files with no network requests and no build step:

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html` in a desktop browser.

## Hand-in program

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders captured by `shoot.mjs` from the game's own
`?shot=` staging parameters, listed in `shots.json`.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/src/main.js` — screens, hunt state, scoring, markers, loupe, input
- `game/src/paint-kit.js` — shared illustrated brushes (houses, lanterns,
  boats, cats) every scene is composed from
- `game/src/scenes-harbor-market.js` — Harbor at Dawn, Lantern Night Market
- `game/src/scenes-hill-garden.js` — Observatory Hill, Greenhouse Morning
- `game/src/scenes-snow-desert.js` — Snowy Village Dusk, Desert Caravan Sunset
- `game/src/audio.js` — synthesized WebAudio cues, no audio files

## License

MIT — see `LICENSE`.
