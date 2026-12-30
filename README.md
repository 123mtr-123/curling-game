# Northstar Curling Club

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/)
[![Rank](https://make.fun/badge/best-curling-game-20261228-2125/123mtr-123/curling-game/rank.svg)](https://make.fun/)
[![Reward](https://make.fun/badge/best-curling-game-20261228-2125/123mtr-123/curling-game/reward.svg)](https://make.fun/)

Built for the [Make the best curling game](https://make.fun/bounty/best-curling-game-20261228-2125) bounty on make.fun.

Play RED against the BLUE skip over eight ends or practice eight solo draws. Run `node serve.ts` with Node 24 and open http://localhost:8080. The static game needs no internet connection or install.

Press Enter for a match or T for practice. Use 1–3 on the menu to choose difficulty. Drag on the ice to aim and set weight, then release to throw. With the keyboard, use left/right for angle and up/down for depth, or WASD. Q curls left, E curls right. Press 1 for draw, 2 for guard, 3 for takeout. Space delivers. Press again and hold during your slide to sweep.

H opens rules, P pauses, M toggles sound, and R replays the last delivery between shots. Enter advances an end.

Run `node test-logic.mjs` and `node render-smoke.mjs` at the repository root. See [design notes](NOTES.md) for rules, staging and limitations.
