# CLOCKWORKS: Canal of the Nine Gates

A turn-based tactics game on a bright isometric clockwork canal. You lead a company of
three carriers through 24 maps of locks, weirs and bridges, against 28 canal beasts and
10 gate bosses, priced in AP and clock tokens.

![license](https://img.shields.io/badge/license-MIT-43d8c9)
![node](https://img.shields.io/badge/node-22%2B-1f6f5f)
![deps](https://img.shields.io/badge/runtime%20deps-none-0a3a44)
![data](https://img.shields.io/badge/data-14%20classes%20%C2%B7%2056%20skills%20%C2%B7%2036%20relics%20%C2%B7%2028%20runes-ffc857)
![world](https://img.shields.io/badge/world-28%20foes%20%C2%B7%2010%20bosses%20%C2%B7%2024%20maps%20%C2%B7%2018%20terrains-ff5d6c)
![rules](https://img.shields.io/badge/rules-24%20edicts%20%C2%B7%2020%20medals-7a5cff)

## About

Every order is paid twice over: first from the carrier's **AP**, then from the shared
**clock tokens** when AP runs out. Foes drop tokens when they fall, so the canal pays
you for pushing deeper. The **clock dial** decides who acts next: a speed meter fills
and a unit acts when it reaches 100, so fast units act more often and slow ones hit
harder per turn.

The **bridges rotate** each round. A bridge turns under your feet, and what was a dry
path becomes water, or the other way round: positioning is never settled. Bosses
**telegraph**: their marked cells show one turn before the blow lands, so you can
step out of them.

**The canal**

- 14 classes, 4 skills each (56 skills), from the Locksmith to the Glassblower
- 36 relics, 28 runes, 24 edicts: every run is priced and modified differently
- 28 foes in four tiers and 10 bosses, each with their own skills
- 24 maps on 13x9 grids, 18 terrains (stone, towpath, water, sump, cover, and more)
- 20 medals, tracked across runs

**The numbers on screen**

- **HIT** is the chance to land: `82 + 4x(SPD - SPD) - cover - daze + mark`
- **DMG** is what a hit deals: `ATK x % - armor/24 + mark + empower`
- **KILL** is whether DMG is at least the target's HP
- Every order shows its price as AP plus tokens, and the ledger at the end of each map
  adds those rows back up: orders spent, kills earned, tokens left.

## What is in the repo

| Path | What it is |
| --- | --- |
| `game/index.html` | The entry page |
| `game/src/main.js` | Boot, input, turn flow, the draw loop |
| `game/src/battle/` | Rules, turn clock, AI, and the battle itself (no DOM) |
| `game/src/data/` | The ten tables and their checks |
| `game/src/render/` | The isometric board on canvas |
| `game/src/ui/` | HUD, orders, preview, and the screens |
| `game/src/campaign/` | Run save, rewards, medals |
| `screenshots/` | Three 1280x720 JPEG slots |
| `main.ts` | Hand-in: copies `game/` and `screenshots/`, writes `dossier.json` |

## Run it

Node 22 or newer, no install:

```sh
node serve.ts              # serves game/ at http://localhost:8080
```

Click a foe to aim, click again to strike. Click a cell to move. **1-4** pick an order,
**Space** ends the turn, **Esc** returns to the title.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and writes
`dossier.json` there. It exits non-zero and prints every refusal when a gate limit is
broken.

## Screenshots

Three slots, all 1280x720 JPEG: `1-combo.jpg` (cover), `2-campaign.jpg`, `3-victory.jpg`.
They are rendered from the running game with headless Chrome at 1280x720.

## Checks

```sh
node tools/smoke-battle.mjs   # one full battle in Node: orders, hits, kills, the end
node tools/smoke-maps.mjs    # all 24 maps build, run and end
```

The data tables check themselves at boot (`validateData`): 14 classes, 56 skills,
36 relics, 28 runes, 28 foes, 10 bosses, 24 maps, 18 terrains, 24 edicts, 20 medals,
with every foe, boss, relic and rune cross-referenced.

## Credits

Built from the turn-based tactics starter kit. The canal, the classes, the foes, the
numbers and the screens are original to this entry; no other entry's files or names
are used.

## License

MIT. See [LICENSE](LICENSE).
