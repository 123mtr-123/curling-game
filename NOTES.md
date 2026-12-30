# Northstar Curling Club

## Rules and tuning

RED is human and BLUE is the skip. A seeded Mulberry32 coin toss assigns the first hammer. The team with hammer throws last. Each end scores only the stones in or touching the house closer than the other side's nearest counting rock. A tie for closest blanks the end. The non-scoring team gets hammer and a blank leaves it unchanged. Choose 1, 3, 5 or 8 ends with L on the title screen (default 3). Ties continue until decided.

On deliveries 1–5, directly or indirectly removing an opposing guard voids the shot and restores every displaced stone. The sixth delivery may remove one. Guards are outside the house between hog and tee. A biter touching the ring counts in the house. Moving a guard legally within play stands. Hogged and out shots use a delivery. The trailing edge must clear the far hog line at some point. If it never does, displaced stones return to their starting positions.

The simulation runs at 120 ticks per second. See game/src/config.js for the unswept centre-line weights. Choose difficulty with 1–4. Easy shows the full trajectory and stop, Club previews to first contact, Hard shows half the path and Expert shows six initial samples. F cycles 1×, 2× and 4× playback, including thinking time, with identical physics steps. Drag towards the desired depth to set weight and direction together. For heavy hits, use preset 3, adjust angle with left/right, then press Space. In-turn bends right and out-turn bends left. Sweep by holding the ice or pressing and holding Space during the slide.

## Scenes and tests

Use ?seed=42 for repeatability. Add &shot=start for the illustrative opening layout, &shot=play for a held mid-delivery frame, &shot=challenge for the Takeout setup, &shot=scored for a scored-practice throw with its random target ring, &shot=free for free practice, &shot=tutorial for the first tutorial step, or &shot=end for a simulated final. The first input releases the held play frame. Staging plays through two ends, then uses scripted draw targets and real collisions in end three. The end scene runs a complete automated match. Both sides use simulated choices in the demonstration. Only BLUE is automatic in live play.

The logic suite steps the same engine as the browser. The render suite checks text and drawing calls on a stub canvas. Browser captures for the submission remain a separate step. Packaging needs the real captures under screenshots/ before the kit can produce a dossier.

## Limits

- Single-player, desktop-first, fixed overhead view. The sheet length is compressed and stones are enlarged for readability. Distances in feet use the house scale.
- Simplified ice and collision model, one sweep strength, no timed release, burned stones, no-tick rule or officiating challenges.
- The skip evaluates current positions and routes without multi-shot planning. The ghost follows the last shooter only. The score grid scrolls to the last eight ends during extras.
- Practice has two modes. 计分练习 (T): eight RED draws, each with a random target ring inside the house and a random starting aim (−0.25…0.25) and power (55–75%), so no fixed key sequence repeats; points are measured from the target (≤13px 100, ≤39px 80, ≤74px 50, elsewhere in the house 20, outside 0), maximum 800. 自由练习 (V): unlimited independent draws, no points, sheet cleared per throw. 教学 (U): four guided steps — drag to aim, pick preset 1 (Draw), throw with Space, hold to sweep — each advancing on the action, with a completion card. Achievement banners carry the throwing team in that team's colour (e.g. "BLUE Perfect Guard!") and the shot history shows the end number (e.g. "E2 RED 3 In house"). On touch devices, Pause and Speed appear as on-canvas buttons during aim/slide; portrait screens show a "横屏体验更佳" hint.
- Press C for one-shot challenges. Draw to the button, clear BLUE and stay in, or curl around the guard. Earn up to three stars each. Best stars, practice points and RED match points are saved locally when storage is available.
- Serve game/ statically over localhost for offline use. Direct file URLs can block ES module imports. No remote assets, telemetry or online services.
