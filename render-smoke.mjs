import assert from "node:assert/strict";
import { game } from "./game/src/match.js";
import { scene, auto } from "./game/src/scenes.js";
import { draw } from "./game/src/overlays.js";
const words = [];
const gradient = { addColorStop() {} };
const canvas = new Proxy(
  {
    fillText(value, x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
      words.push(String(value));
    },
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  },
  { get: (target, k) => target[k] ?? (() => {}) },
);
let passed = 0;
function check(name, g, ...expected) {
  words.length = 0;
  draw(canvas, { best: 0, record: 0, ...g });
  for (const text of [
    "HOG LINE",
    "BACK LINE",
    "FREE GUARD ZONE",
    "LINE SCORE",
    "SHOT HISTORY",
    "SHOT WEIGHT",
    "HAMMER",
    ...expected,
  ]) {
    assert.ok(
      words.some((w) => w.includes(text)),
      name + " missing " + text,
    );
  }
  console.log("PASS", name);
  passed++;
}
check("?shot=start", scene("start"), "Play match", "Practice", "Club");
check(
  "?shot=play",
  scene("play"),
  "SWEEP!",
  "SWEEPING!",
  "YOUR THROW",
  "0 protected",
);
check("?shot=end", scene("end"), "MATCH COMPLETE", "WINS", "Σ");
check("title", scene(), "NORTHSTAR", "Hard", "Easy");
const g = game(31);
check("aim", g, "5 protected", "DRAW", "OUT", "IN");
check("pause", { ...g, paused: true }, "Paused", "Resume", "U  Tutorial");
check("rules", { ...g, rules: true }, "throws 1–5", "Close rules");
for (let j = 0; j < 16; j++) auto(g);
check("summary", g, "END 1 COMPLETE", "Next hammer", "Next end");
check("ghost", { ...g, ghost: 0 }, "INSTANT REPLAY");
check("match over", scene("end", 77), "Main menu", "WINS", "Replay last shot");
const touch = game(1);
touch.touch = true;
touch.team = "BLUE";
auto(touch, { p: 40, aim: 0, turn: 1 });
words.length = 0;
draw(canvas, touch);
for (const id of ["p", "f"]) assert.ok(touch.buttons.some(b => b.id === id));
assert.ok(words.includes("BLUE Perfect Guard!"));
assert.ok(!words.includes("RED Perfect Guard!"));
assert.ok(words.includes("E1   BLUE   1"));
console.log("PASS touch controls and BLUE attribution");
passed++;
for (const [mode, expected] of [["scored", "Scored practice"], ["free", "Free practice"], ["tutorial", "Here, dragging only sets aim."]]) {
  words.length = 0;
  draw(canvas, game(1, 1, mode));
  assert.ok(words.includes(expected));
  console.log("PASS", mode);
  passed++;
}
check("final achievement", { ...g, banner: { team: "RED", text: "Takeout!" } }, "RED Takeout!");
const tutorial = game(1, 1, "tutorial");
tutorial.phase = "over";
tutorial.tutorial.step = 5;
words.length = 0;
draw(canvas, tutorial);
for (const text of ["TUTORIAL COMPLETE", "Tutorial complete", "ENTER   /   MAIN MENU"]) assert.ok(words.includes(text));
for (const text of ["SWEEPING!", "FINAL SCORE"]) assert.ok(!words.includes(text));
console.log("PASS tutorial completion");
passed++;
const paused = { ...game(1), paused: true, confirmTutorial: true };
words.length = 0;
draw(canvas, paused);
for (const text of ["Leave current match and start tutorial?", "Yes", "No"]) assert.ok(words.includes(text));
for (const text of ["U  Tutorial", "Resume", "Main menu"]) assert.ok(!words.includes(text));
assert.deepEqual(paused.buttons.map(b => b.id).sort(), ["confirmNo", "confirmYes"]);
console.log("PASS tutorial confirmation replaces pause menu");
passed++;
console.log(passed, "passed");
