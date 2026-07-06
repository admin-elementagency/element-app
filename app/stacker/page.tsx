"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ============================================================
   STACK TO THE TOP — a fair Stacker-style arcade game
   7 columns x 15 rows. Stop the moving row; only blocks that
   overlap the row beneath survive. Reach the checkpoint for a
   Minor Prize, the top row for the Major Prize. Pure skill —
   no hidden payout logic.
   ============================================================ */

const COLS = 7;
const ROWS = 15;
const MINOR_ROW = 9; // 0-indexed from the bottom (the 10th row)
const MAJOR_ROW = ROWS - 1;

type Span = { start: number; width: number };

type Phase =
  | "idle"
  | "countdown"
  | "moving"
  | "minorPrompt"
  | "gameover"
  | "minorWin"
  | "majorWin";

interface GameState {
  phase: Phase;
  rows: (Span | null)[]; // locked-in rows, index 0 = bottom
  row: number; // index of the currently moving row
  pos: number; // leftmost column of the moving span
  dir: 1 | -1;
  width: number;
  count: number; // countdown value
  trimmed: { row: number; cols: number[] } | null; // blocks lost on the last press
  reachedMinor: boolean;
}

interface Settings {
  startWidth: number; // 1–5
  speed: number; // multiplier, 0.5–2
  sound: boolean;
}

interface Stats {
  plays: number;
  minors: number;
  majors: number;
  bestRow: number; // highest row ever locked in (1-based for display)
}

const DEFAULT_SETTINGS: Settings = { startWidth: 5, speed: 1, sound: true };
const DEFAULT_STATS: Stats = { plays: 0, minors: 0, majors: 0, bestRow: 0 };

function freshGame(startWidth: number): GameState {
  return {
    phase: "idle",
    rows: Array(ROWS).fill(null),
    row: 0,
    pos: 0,
    dir: 1,
    width: startWidth,
    count: 3,
    trimmed: null,
    reachedMinor: false,
  };
}

/** Steps per second for a given row — the speed curve. */
function rowSpeed(row: number, mult: number): number {
  return (3 + row * 0.75) * mult;
}

/** Advance the moving span one column, bouncing off the walls. */
function step(g: GameState): GameState {
  if (g.phase !== "moving") return g;
  let dir = g.dir;
  let pos = g.pos + dir;
  if (pos < 0 || pos + g.width > COLS) {
    dir = dir === 1 ? -1 : 1;
    pos = g.pos + dir;
    pos = Math.max(0, Math.min(pos, COLS - g.width));
  }
  return { ...g, pos, dir };
}

/** Lock the moving row in place: keep the overlap, trim the rest. */
function press(g: GameState): GameState {
  if (g.phase !== "moving") return g;
  const below: Span =
    g.row === 0 ? { start: 0, width: COLS } : (g.rows[g.row - 1] as Span);
  const lo = Math.max(g.pos, below.start);
  const hi = Math.min(g.pos + g.width, below.start + below.width);
  const keep = hi - lo;

  const trimmedCols: number[] = [];
  for (let c = g.pos; c < g.pos + g.width; c++) {
    if (c < lo || c >= hi) trimmedCols.push(c);
  }
  const trimmed = trimmedCols.length ? { row: g.row, cols: trimmedCols } : null;

  if (keep <= 0) {
    return { ...g, phase: "gameover", trimmed };
  }

  const rows = [...g.rows];
  rows[g.row] = { start: lo, width: keep };

  if (g.row === MAJOR_ROW) {
    return { ...g, rows, trimmed, phase: "majorWin" };
  }
  if (g.row === MINOR_ROW) {
    return { ...g, rows, trimmed, phase: "minorPrompt", reachedMinor: true };
  }
  return advance({ ...g, rows, trimmed, width: keep, pos: lo });
}

/** Move up to the next row and keep playing. */
function advance(g: GameState): GameState {
  const row = g.row + 1;
  const pos = Math.max(0, Math.min(g.pos, COLS - g.width));
  return { ...g, phase: "moving", row, pos };
}

/* ---------- tiny WebAudio sound engine (no assets) ---------- */

function useSounds(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const play = useCallback(
    (freq: number, dur: number, type: OscillatorType = "square", vol = 0.04) => {
      if (!enabledRef.current) return;
      try {
        if (!ctxRef.current) {
          ctxRef.current = new AudioContext();
        }
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch {
        /* audio unavailable — ignore */
      }
    },
    []
  );

  return {
    tick: useCallback(() => play(220, 0.03, "square", 0.02), [play]),
    lock: useCallback(() => play(140, 0.15, "square", 0.06), [play]),
    trim: useCallback(() => play(90, 0.25, "sawtooth", 0.05), [play]),
    lose: useCallback(() => {
      play(160, 0.3, "sawtooth", 0.06);
      setTimeout(() => play(110, 0.5, "sawtooth", 0.06), 200);
    }, [play]),
    minor: useCallback(() => {
      [523, 659, 784].forEach((f, i) =>
        setTimeout(() => play(f, 0.2, "square", 0.05), i * 120)
      );
    }, [play]),
    major: useCallback(() => {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
        setTimeout(() => play(f, 0.25, "square", 0.05), i * 130)
      );
    }, [play]),
  };
}

/* ------------------------- component ------------------------ */

export default function StackerPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);
  const [game, setGame] = useState<GameState>(() => freshGame(5));
  const [showSettings, setShowSettings] = useState(false);
  const sounds = useSounds(settings.sound);
  const prevPhase = useRef<Phase>("idle");

  // load persisted settings + stats
  useEffect(() => {
    try {
      const s = localStorage.getItem("stacker.settings");
      if (s) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(s) });
      const t = localStorage.getItem("stacker.stats");
      if (t) setStats({ ...DEFAULT_STATS, ...JSON.parse(t) });
    } catch {
      /* corrupted storage — use defaults */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("stacker.settings", JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem("stacker.stats", JSON.stringify(stats));
    } catch {}
  }, [stats]);

  // movement loop — interval speed depends on the current row
  useEffect(() => {
    if (game.phase !== "moving") return;
    const delay = 1000 / rowSpeed(game.row, settings.speed);
    const id = setInterval(() => {
      sounds.tick();
      setGame((g) => step(g));
    }, delay);
    return () => clearInterval(id);
  }, [game.phase, game.row, settings.speed, sounds]);

  // countdown 3-2-1
  useEffect(() => {
    if (game.phase !== "countdown") return;
    const id = setTimeout(() => {
      setGame((g) => {
        if (g.phase !== "countdown") return g;
        return g.count > 1
          ? { ...g, count: g.count - 1 }
          : { ...g, phase: "moving" };
      });
    }, 700);
    return () => clearTimeout(id);
  }, [game.phase, game.count]);

  // clear the trimmed-block animation after it plays
  useEffect(() => {
    if (!game.trimmed) return;
    const id = setTimeout(
      () => setGame((g) => ({ ...g, trimmed: null })),
      500
    );
    return () => clearTimeout(id);
  }, [game.trimmed]);

  // phase-transition side effects: sounds + stats
  useEffect(() => {
    const was = prevPhase.current;
    prevPhase.current = game.phase;
    if (was === game.phase) return;
    if (game.phase === "gameover") {
      sounds.lose();
      setStats((s) => ({
        ...s,
        bestRow: Math.max(s.bestRow, game.row),
      }));
    } else if (game.phase === "minorPrompt") {
      sounds.minor();
    } else if (game.phase === "minorWin") {
      setStats((s) => ({
        ...s,
        minors: s.minors + 1,
        bestRow: Math.max(s.bestRow, MINOR_ROW + 1),
      }));
    } else if (game.phase === "majorWin") {
      sounds.major();
      setStats((s) => ({
        ...s,
        majors: s.majors + 1,
        bestRow: ROWS,
      }));
    }
  }, [game.phase, game.row, sounds]);

  const startGame = useCallback(() => {
    setStats((s) => ({ ...s, plays: s.plays + 1 }));
    setGame({
      ...freshGame(settings.startWidth),
      phase: "countdown",
    });
  }, [settings.startWidth]);

  // the big red button (and spacebar, and tapping the screen)
  const handlePress = useCallback(() => {
    setGame((g) => {
      if (g.phase === "moving") {
        const next = press(g);
        if (next.phase === "gameover") {
          // lose sound handled by phase effect
        } else if (next.trimmed) {
          sounds.trim();
        } else {
          sounds.lock();
        }
        return next;
      }
      return g;
    });
  }, [sounds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (game.phase === "moving") handlePress();
        else if (
          game.phase === "idle" ||
          game.phase === "gameover" ||
          game.phase === "minorWin" ||
          game.phase === "majorWin"
        )
          startGame();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game.phase, handlePress, startGame]);

  const collectMinor = () =>
    setGame((g) => ({ ...g, phase: "minorWin" }));
  const goForMajor = () => {
    setGame((g) => {
      const span = g.rows[MINOR_ROW] as Span;
      return advance({ ...g, width: span.width, pos: span.start });
    });
  };

  /* ------------------------- render ------------------------- */

  const movingLit = (r: number, c: number) =>
    game.phase === "moving" &&
    r === game.row &&
    c >= game.pos &&
    c < game.pos + game.width;

  const placedLit = (r: number, c: number) => {
    const span = game.rows[r];
    return !!span && c >= span.start && c < span.start + span.width;
  };

  const trimmedAt = (r: number, c: number) =>
    !!game.trimmed && game.trimmed.row === r && game.trimmed.cols.includes(c);

  const renderRow = (r: number) => (
    <div key={r} className="flex gap-[3px] justify-center">
      {Array.from({ length: COLS }, (_, c) => {
        const lit = movingLit(r, c) || placedLit(r, c);
        const falling = trimmedAt(r, c);
        return (
          <div
            key={c}
            className={
              "stk-cell" +
              (lit ? " stk-lit" : "") +
              (falling ? " stk-fall" : "")
            }
          />
        );
      })}
    </div>
  );

  // rows rendered top -> bottom, with the minor-prize divider inserted
  const gridRows: React.ReactNode[] = [];
  for (let r = ROWS - 1; r >= 0; r--) {
    gridRows.push(renderRow(r));
    if (r === MINOR_ROW + 1) {
      gridRows.push(
        <div key="minor-banner" className="stk-banner stk-banner-minor">
          <span>◆</span> MINOR PRIZE <span>◆</span>
        </div>
      );
    }
  }

  const statusText = () => {
    switch (game.phase) {
      case "idle":
        return "PRESS START TO PLAY";
      case "countdown":
        return `READY… ${game.count}`;
      case "moving":
        return `ROW ${game.row + 1} / ${ROWS} — STOP IT!`;
      case "minorPrompt":
        return "MINOR PRIZE REACHED!";
      case "gameover":
        return `GAME OVER — REACHED ROW ${game.row}`;
      case "minorWin":
        return "★ MINOR PRIZE WON! ★";
      case "majorWin":
        return "★★★ MAJOR PRIZE WON!!! ★★★";
    }
  };

  const bulbs = (count: number, cls: string) =>
    Array.from({ length: count }, (_, i) => (
      <div key={i} className={`stk-bulb ${cls}`} />
    ));

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 select-none font-mono">
      <style>{css}</style>

      <div className="stk-cabinet">
        {/* marquee */}
        <div className="stk-marquee">STACK TO THE TOP</div>
        <div className="stk-banner stk-banner-major">
          <span>★</span> MAJOR PRIZE <span>★</span>
        </div>

        <div className="flex items-stretch gap-2">
          {/* left rail */}
          <div className="flex flex-col justify-between py-1 gap-[6px]">
            {bulbs(5, "stk-bulb-yellow")}
            {bulbs(9, "stk-bulb-blue")}
          </div>

          {/* playfield */}
          <div
            className="stk-panel relative flex-1"
            onPointerDown={() => {
              if (game.phase === "moving") handlePress();
            }}
          >
            <div className="flex flex-col gap-[3px]">{gridRows}</div>

            {/* overlays */}
            {game.phase === "countdown" && (
              <div className="stk-overlay">
                <div className="stk-count">{game.count}</div>
              </div>
            )}
            {game.phase === "minorPrompt" && (
              <div className="stk-overlay">
                <div className="text-yellow-300 text-lg font-bold mb-3 stk-flash">
                  MINOR PRIZE!
                </div>
                <button className="stk-btn stk-btn-blue" onClick={collectMinor}>
                  COLLECT PRIZE
                </button>
                <button className="stk-btn stk-btn-red mt-2" onClick={goForMajor}>
                  GO FOR MAJOR ▲
                </button>
              </div>
            )}
            {(game.phase === "gameover" ||
              game.phase === "minorWin" ||
              game.phase === "majorWin") && (
              <div className="stk-overlay">
                <div
                  className={
                    "text-lg font-bold mb-3 text-center px-4 " +
                    (game.phase === "gameover"
                      ? "text-red-400"
                      : "text-yellow-300 stk-flash")
                  }
                >
                  {game.phase === "gameover" && "GAME OVER"}
                  {game.phase === "minorWin" && "★ MINOR PRIZE! ★"}
                  {game.phase === "majorWin" && "★★ MAJOR PRIZE!! ★★"}
                </div>
                <button className="stk-btn stk-btn-red" onClick={startGame}>
                  PLAY AGAIN
                </button>
              </div>
            )}
          </div>

          {/* right rail */}
          <div className="flex flex-col justify-between py-1 gap-[6px]">
            {bulbs(5, "stk-bulb-yellow")}
            {bulbs(9, "stk-bulb-blue")}
          </div>
        </div>

        {/* status line */}
        <div className="stk-status">{statusText()}</div>

        {/* controls */}
        <div className="flex items-center justify-center gap-6 mt-3">
          <div className="text-[10px] text-neutral-400 text-right leading-4 w-20">
            PLAYS {stats.plays}
            <br />
            MINOR {stats.minors}
            <br />
            MAJOR {stats.majors}
          </div>

          <button
            aria-label={game.phase === "moving" ? "Stop" : "Start"}
            className="stk-bigbtn"
            onPointerDown={() => {
              if (game.phase === "moving") handlePress();
              else if (game.phase !== "countdown" && game.phase !== "minorPrompt")
                startGame();
            }}
          >
            {game.phase === "moving" ? "STOP" : "START"}
          </button>

          <div className="text-[10px] text-neutral-400 leading-4 w-20">
            BEST ROW
            <br />
            <span className="text-yellow-400 text-sm">
              {stats.bestRow || "—"}
            </span>
            <br />
            <button
              className="underline hover:text-white"
              onClick={() => setShowSettings((v) => !v)}
            >
              SETTINGS
            </button>
          </div>
        </div>

        <div className="text-center text-[10px] text-neutral-500 mt-2">
          SPACEBAR / TAP THE SCREEN TO STOP · PURE SKILL · NO RIGGED PAYOUTS
        </div>

        {/* settings */}
        {showSettings && (
          <div className="stk-settings">
            <label className="flex items-center justify-between gap-3">
              <span>START WIDTH</span>
              <input
                type="range"
                min={1}
                max={5}
                value={settings.startWidth}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    startWidth: Number(e.target.value),
                  }))
                }
              />
              <span className="w-6 text-right">{settings.startWidth}</span>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span>SPEED</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.25}
                value={settings.speed}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, speed: Number(e.target.value) }))
                }
              />
              <span className="w-6 text-right">{settings.speed}x</span>
            </label>
            <label className="flex items-center justify-between gap-3">
              <span>SOUND</span>
              <input
                type="checkbox"
                checked={settings.sound}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, sound: e.target.checked }))
                }
              />
            </label>
            <div className="text-neutral-500 text-[9px] mt-1">
              Settings apply to the next game.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------- styles -------------------------- */

const css = `
.stk-cabinet {
  background: linear-gradient(180deg, #f5f2ea, #ddd8cc);
  border-radius: 18px;
  padding: 14px 12px 16px;
  width: min(420px, 100%);
  box-shadow: 0 20px 60px rgba(0,0,0,.6), inset 0 0 0 3px #c9c2b2;
}
.stk-marquee {
  font-weight: 900;
  text-align: center;
  font-size: clamp(18px, 5vw, 26px);
  letter-spacing: 1px;
  color: #ffd400;
  -webkit-text-stroke: 1.5px #c62828;
  text-shadow: 0 2px 0 #8e0000, 0 0 14px rgba(255,212,0,.5);
  margin-bottom: 6px;
}
.stk-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 6px;
  padding: 3px 0;
  color: #fff;
  text-shadow: 0 0 6px rgba(255,255,255,.8);
  border-radius: 4px;
}
.stk-banner-major {
  background: linear-gradient(90deg, #7a0e14, #4a060b 30%, #4a060b 70%, #7a0e14);
  border: 1px solid #a3161f;
  margin-bottom: 6px;
}
.stk-banner-minor {
  background: linear-gradient(90deg, #7a0e14, #4a060b 30%, #4a060b 70%, #7a0e14);
  border: 1px solid #a3161f;
  margin: 2px 0;
}
.stk-panel {
  background: radial-gradient(circle at 50% 30%, #3d040a, #24020a 80%);
  border: 3px solid #111;
  border-radius: 8px;
  padding: 8px 6px;
  box-shadow: inset 0 0 30px rgba(0,0,0,.8);
  cursor: pointer;
  touch-action: manipulation;
}
.stk-cell {
  width: 100%;
  max-width: 44px;
  aspect-ratio: 1;
  flex: 1;
  border-radius: 3px;
  background: #3a0a10;
  box-shadow: inset 0 0 4px rgba(0,0,0,.7);
}
.stk-lit {
  background: radial-gradient(circle at 50% 40%, #ff8a80, #ff1744 55%, #c4001d);
  box-shadow: 0 0 10px rgba(255,23,68,.9), 0 0 22px rgba(255,23,68,.45);
}
.stk-fall {
  background: radial-gradient(circle at 50% 40%, #ff8a80, #ff1744 55%, #c4001d);
  animation: stkFall .45s ease-in forwards;
}
@keyframes stkFall {
  to { transform: translateY(26px); opacity: 0; }
}
.stk-bulb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex: 1;
  max-height: 22px;
}
.stk-bulb-yellow {
  background: radial-gradient(circle at 35% 35%, #fff7c0, #ffd400 55%, #e6a700);
  box-shadow: 0 0 6px rgba(255,212,0,.7);
  animation: stkTwinkle 1.6s infinite;
}
.stk-bulb-blue {
  background: radial-gradient(circle at 35% 35%, #d0e8ff, #2979ff 55%, #0d47a1);
  box-shadow: 0 0 6px rgba(41,121,255,.7);
  animation: stkTwinkle 1.6s infinite .8s;
}
@keyframes stkTwinkle {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(.55); }
}
.stk-status {
  text-align: center;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #1a1a1a;
  background: #efe9da;
  border: 1px solid #c9c2b2;
  border-radius: 6px;
  padding: 5px 0;
  min-height: 27px;
}
.stk-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10,0,3,.82);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.stk-count {
  font-size: 64px;
  font-weight: 900;
  color: #ffd400;
  text-shadow: 0 0 24px rgba(255,212,0,.8);
  animation: stkPop .7s ease infinite;
}
@keyframes stkPop {
  0% { transform: scale(.6); opacity: .4; }
  35% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
.stk-flash { animation: stkFlash .5s steps(2) infinite; }
@keyframes stkFlash { 50% { opacity: .35; } }
.stk-btn {
  font-family: inherit;
  font-weight: 800;
  font-size: 13px;
  letter-spacing: 1px;
  padding: 10px 18px;
  border-radius: 8px;
  border: 2px solid rgba(255,255,255,.25);
  color: #fff;
  cursor: pointer;
}
.stk-btn-red {
  background: linear-gradient(180deg, #ff5252, #c62828);
  box-shadow: 0 4px 0 #7f1414, 0 0 16px rgba(255,82,82,.4);
}
.stk-btn-blue {
  background: linear-gradient(180deg, #448aff, #1565c0);
  box-shadow: 0 4px 0 #0b3d7a, 0 0 16px rgba(68,138,255,.4);
}
.stk-btn:active { transform: translateY(2px); box-shadow: none; }
.stk-bigbtn {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  font-family: inherit;
  font-weight: 900;
  font-size: 14px;
  letter-spacing: 1px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0,0,0,.6);
  background: radial-gradient(circle at 50% 30%, #ff6b6b, #d32f2f 60%, #9a0007);
  border: 6px solid #263238;
  box-shadow: 0 6px 0 #101820, 0 0 24px rgba(255,23,68,.35), inset 0 3px 8px rgba(255,255,255,.35);
  cursor: pointer;
  touch-action: manipulation;
}
.stk-bigbtn:active {
  transform: translateY(4px);
  box-shadow: 0 2px 0 #101820, inset 0 3px 8px rgba(0,0,0,.3);
}
.stk-settings {
  margin-top: 10px;
  background: #efe9da;
  border: 1px solid #c9c2b2;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 11px;
  font-weight: 700;
  color: #1a1a1a;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stk-settings input[type=range] { flex: 1; accent-color: #c62828; }
.stk-settings input[type=checkbox] { accent-color: #c62828; width: 16px; height: 16px; }
`;
