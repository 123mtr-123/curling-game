import { mulberry32, protectedCount, X, tee, house, hog, radius } from "./config.js";
import { launch, step, ringPoints, range, counts, guard, speed, skipSweeps } from "./physics.js";
import { evaluateChallenge } from "./challenges.js";
export const other = (t) => (t === "RED" ? "BLUE" : "RED");
export const remaining = (g, t) => 8 - g.used[t];
export const protectedLeft = (g) => Math.max(0, protectedCount - g.n);
export function game(seed, level = 1, practice = false, ends = 8) {
  const rng = mulberry32(seed);
  const hammer = rng() < 0.5 ? "RED" : "BLUE";
  const g = {
    rng,
    level,
    practice: Boolean(practice),
    scored: practice === true || practice === "scored",
    tutorial: practice === "tutorial" ? { step: 1, feedback: "" } : null,
    ends,
    points: 0,
    practiceShots: [],
    hammer,
    lines: [],
    history: [],
    score: { RED: 0, BLUE: 0 },
  };
  next(g);
  return g;
}
export function next(g) {
  Object.assign(g, {
    stones: [],
    banner: null,
    endEvent: null,
    used: { RED: 0, BLUE: 0 },
    n: 0,
    end: g.lines.length + 1,
    team: g.practice ? "RED" : other(g.hammer),
    phase: "aim",

    plan: null,
  });
  prepareShot(g);
}
function prepareShot(g) {
  g.shot = { p: 65, turn: 1, aim: 0 };
  if (!g.scored) return;
  const angle = g.rng() * Math.PI * 2;
  const r = g.rng() * 80;
  g.target = { x: X + r * Math.cos(angle), y: tee + r * Math.sin(angle) };
  g.shot.aim = g.rng() * 0.5 - 0.25;
  g.shot.p = 55 + Math.floor(g.rng() * 21);
}

const lessons = [
  ["drag", "Aim set"],
  ["draw", "Draw selected"],
  ["throw", "Stone released"],
  ["sweep", "Sweeping!"],
];
export function learn(g, action) {
  const t = g.tutorial;
  if (!t || lessons[t.step - 1]?.[0] !== action) return;
  t.feedback = lessons[t.step - 1][1];
  t.step++;
}

export function score(stones) {
  const order = stones.filter(counts).sort((a, b) => range(a) - range(b));
  const line = { RED: 0, BLUE: 0 };
  if (order.length) {
    const t = order[0].team;
    const rival = order.find((s) => s.team !== t);
    line[t] = order.filter(
      (s) => !rival || range(s) < range(rival) - 1e-7,
    ).length;
  }
  return line;
}
export function finish(g) {
  const line = score(g.stones);
  g.lines.push(line);
  const lead = g.score.RED - g.score.BLUE;
  const scorer = line.RED ? "RED" : line.BLUE ? "BLUE" : null;
  g.endEvent = scorer && scorer !== g.hammer ? "Steal!"
    : lead * (lead + line.RED - line.BLUE) < 0 ? "Lead Changed!" : null;
  for (const t of ["RED", "BLUE"]) {
    g.score[t] += line[t];
    if (line[t]) g.hammer = other(t);
  }
  g.phase = g.end >= g.ends && g.score.RED !== g.score.BLUE ? "over" : "summary";
}
export function deliver(g, shot = g.shot) {
  if (g.phase !== "aim") return;
  if (g.tutorial && g.tutorial.step !== 3) return;
  learn(g, "throw");
  if (g.team === "RED") g.banner = null;
  if (g.practice) g.stones = [];
  g.shot = shot;
  // g.stones stays immutable throughout flight. Only the working copies move.
  g.flight = launch(g.stones, g.team, shot);
  g.n++;
  g.used[g.team]++;
  g.phase = "slide";
}
export function manualSweep(g, held) {
  return !!(
    held &&
    g.phase === "slide" &&
    g.team === "RED" &&
    !g.flight.a.out &&
    speed(g.flight.a) > 1
  );
}
export function advance(g, held = false) {
  const f = g.flight,
    a = f.a;
  f.sweeping =
    manualSweep(g, held) ||
    (g.team === "BLUE" && skipSweeps(f, g.shot));
  if (f.sweeping) learn(g, "sweep");
  if (!step(f, f.sweeping)) return;
  // Deliveries one through five protect every opposing guard, even on
  // indirect hits or when the shooter itself has already left the sheet.
  const removed = (s) => s.out || s.y - radius >= hog;
  const before = g.stones;
  const foul =
    g.n <= protectedCount &&
    before.some((s, i) => s.team !== g.team && guard(s) && removed(f.all[i]));
  const hogged = !a.crossed;
  const result = foul
    ? "Guard violation"
    : hogged
      ? "Hogged"
      : removed(a)
        ? "Out"
        : counts(a)
          ? "In house"
          : guard(a)
            ? "Guard"
            : "In play";
  g.stones = f.all.flatMap((s, i) => {
    const original = before[i];
    if (foul || hogged) {
      if (!original) return [];
      if (s.out || s.x !== original.x || s.y !== original.y) return [{ ...original }];
      return [original];
    }
    return removed(s) ? [] : [{ ...s, vx: 0, vy: 0, turn: 0 }];
  });
  const opponents = stones => stones.filter(s => s.team !== g.team).length;
  const lost = opponents(before) - opponents(g.stones);
  const inHouse = result === "In house";
  if (lost >= 2) g.banner = { team: g.team, text: "Double Takeout!" };
  else if (lost && inHouse) g.banner = { team: g.team, text: "Takeout!" };
  else if (inHouse && range(a) <= 13 && g.stones.every(s => range(s) >= range(a)))
    g.banner = { team: g.team, text: "Perfect Draw!" };
  else if (result === "Guard" && Math.abs(a.x - X) <= 60)
    g.banner = { team: g.team, text: "Perfect Guard!" };
  g.history.unshift({ end: g.end, team: g.team, result, n: g.n });
  g.history.length = Math.min(5, g.history.length);
  g.replay = { target: g.target, path: f.path, team: g.team };
  g.phase = "aim";
  if (g.challenge) {
    if (g.n >= g.challenge.throws) {
      g.challengeResult = evaluateChallenge(g);
      g.phase = "over";
    }
  } else if (g.practice) {
    if (g.scored) {
      const distance = Math.hypot(a.x - g.target.x, a.y - g.target.y);
      const points = inHouse ? (distance <= 74 ? ringPoints(distance) : 20) : 0;
      g.practiceShots.push({ distanceFt: 6 * distance / house, points, inHouse });
      g.points += points;
      if (g.n === 8) g.phase = "over";
    } else if (g.tutorial) {
      if (g.tutorial.step === 5) {
        g.tutorial.feedback = result + "  /  " + (6 * range(a) / house).toFixed(1) + " ft from button";
        g.phase = "over";
      } else {
        g.tutorial.step = 3;
        g.tutorial.feedback = "Missed sweep. Try again.";
      }
    }
  } else if (g.n === 16) finish(g);
  else g.team = other(g.team);
  g.plan = null;
  if (g.phase === "aim") prepareShot(g);
  return result;
}
