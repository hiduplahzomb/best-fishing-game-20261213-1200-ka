# MOONREEL — one night, full moon

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/hiduplahzomb/best-fishing-game-20261213-1200-ka/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/hiduplahzomb/best-fishing-game-20261213-1200-ka/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

One full-moon night of fishing, 8:00 PM to 4:00 AM, in a harbor that only
wakes up after dark. Pick one of **6 named spots** — Lantern Pier, River
Mouth, Coral Reef, Sunken Wreck, Mangrove Swamp and the Moon Abyss — choose
a bait, cast into one of **3 depth layers**, and fight what bites.

## How it plays

- **Tension fight.** Hold SPACE or the mouse to reel: line tension climbs.
  Release to give line. The safe zone is 35–70%; past 85% the line can snap.
  Every fish has stamina and a visible pattern — run, dive, leap, rest —
  and the banner tells you when to ease off.
- **18 named species**, from Silver Anchovy to the legendary Moon Leviathan,
  each with its own weight range, coin value, favorite depth and rarity.
  Spot × depth × bait odds decide what bites; the sonar shows fish per layer.
- **9 baits and a shop.** Coins from catches buy better bait and reel
  upgrades mid-night. Weather turns every few minutes and shifts the odds.
- **Log and night report.** Every catch is logged with name, weight, coins
  and spot; species records are kept. At 4:00 AM the night is graded S–D
  with total fish, total weight, coins earned and species found.
- **Controls:** SPACE/click cast + hold to reel, 1–6 spot, ↑↓ depth,
  A/D bait, B shop/sonar/log, Enter buy, R restart the night. The game
  auto-starts on the pier — no menu in the way.

## Running it

Static files, no build step, no network. Serve the folder and open the game:

```sh
python3 -m http.server 8080
# then open http://localhost:8080/game/
```

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `/output` and writes the dossier with the
vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
