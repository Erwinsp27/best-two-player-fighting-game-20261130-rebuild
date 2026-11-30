[![Make the best two-player fighting game](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200/)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Erwinsp27/best-two-player-fighting-game-20261130-rebuild/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200/)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Erwinsp27/best-two-player-fighting-game-20261130-rebuild/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200/)

# Lantern Clash: Duel at the Night Market

A complete, original two-player fighting game for two people sharing one
keyboard at one screen. Sari the Lantern Keeper and Bimo the Kite Runner
settle who gets the best pitch on a wooden river barge at a night market at
dusk — with lantern poles and kite string. No network, no audio files, no
borrowed engine: the game is static files that play offline in desktop
Chrome, and every sound is synthesized at runtime.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Press **Enter** or click **Start**.

- **Player 1 — Sari** (long reach, slower): `A`/`D` move, `W` jump,
  `S` duck/block, `F` Pole Jab (6 dmg), `G` Pole Sweep (12 dmg, longest
  reach), `R` Lantern Flash (16 dmg, ring special), `Shift` dash step.
- **Player 2 — Bimo** (close range, faster): `◀`/`▶` move, `▲` jump,
  `▼` duck/block, `K` Kite-String Slash (5 dmg), `L` Spinning Whirl
  (10 dmg, ring), `;` Kite Dive (15 dmg, strikes from above and beats a
  block), Right `Shift` quick dash.

Blocking (hold duck, facing the attacker) stops ordinary attacks outright
and takes only 2 chip damage from specials — but attacks from behind and
Bimo's dive still land. A low sweep passes over a jumping fighter.
`P` pauses, `M` mutes, and the fight pauses itself if the tab loses focus.

## Rounds

Both fighters start each round at 100 health. A round lasts 60 seconds and
ends at a knockout, or on the timer with the healthier fighter winning; an
exact tie is a draw and neither fighter takes a pip. First to 2 round pips
wins the match. After each round a banner names the winner; after the match
a rematch resets pips, health, and the timer.

## Source layout

The game's own source is split into parts with one clear job each, under
`game/src/`:

- `tuning.js` — tuning numbers and colours (stage, speeds, damage, timer).
- `fighters.js` — the fighters and their moves (range, damage, cooldown,
  recovery, shapes).
- `round-rules.js` — the rules of a round (movement, hits, blocking,
  cooldowns, timer, pips, match end).
- `drawing.js` — drawing the barge, fighters, health bars, banners, and
  control strips.
- `sound.js` — synthesized sound (WebAudio tones and shaped noise only).
- `input.js` — keyboard and mouse input for both players at once.
- `screenshot-scenes.js` — staging the four screenshot scenes from the
  real rules, deterministically.
- `main.js` — the frame loop and glue between input, rules, drawing,
  and sound.

`main.ts` at the repository root copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts` (the kit's copy, unchanged). Run it locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

The four images in `screenshots/` are real renders of this game's own
running code in desktop Chrome, staged by playing the real rules forward
from a fresh start: the mid-fight cover, the title screen, the
special-move/block moment, and a round just ended. The first by filename
is the cover.

## License

MIT — see [LICENSE](LICENSE). All art, names, and sounds are original to
this entry.
