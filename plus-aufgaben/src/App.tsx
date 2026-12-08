import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TASKS, MONSTERS, BACKGROUNDS } from "./tasks";
import "./App.css";

type Phase = "title" | "task";

const AUTOPLAY_LAND_MS = 1600; // Zeit zwischen zwei ankommenden Monstern
const AUTOPLAY_NEXT_MS = 3200; // Wartezeit nach Vollständigkeit bis zur nächsten Aufgabe

function playSound(path: string) {
  const audio = new Audio(path);
  audio.volume = 0.9;
  audio.play().catch(() => {
    /* Datei evtl. noch nicht vorhanden - einfach ignorieren */
  });
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("title");
  const [taskIdx, setTaskIdx] = useState(0);
  const [arrived, setArrived] = useState(0); // wie viele der b-Monster schon gelandet sind
  const [autoplay, setAutoplay] = useState(true);
  const timer = useRef<number | undefined>(undefined);

  const task = TASKS[taskIdx];
  const icon = MONSTERS[taskIdx % MONSTERS.length];
  const bg = phase === "title" ? "/img/bg_title.jpg" : BACKGROUNDS[taskIdx % BACKGROUNDS.length];

  const cols = 5;
  const rows = task ? task.fields / cols : 2;

  const goNextTask = useCallback(() => {
    setTaskIdx((i) => (i + 1 < TASKS.length ? i + 1 : i));
    setArrived(0);
  }, []);

  const goPrevTask = useCallback(() => {
    setTaskIdx((i) => (i > 0 ? i - 1 : i));
    setArrived(0);
  }, []);

  const start = useCallback(() => {
    setPhase("task");
    setTaskIdx(0);
    setArrived(0);
  }, []);

  // Fortschritt innerhalb einer Aufgabe: ein Monster nach dem anderen landet
  useEffect(() => {
    if (phase !== "task" || !autoplay) return;
    window.clearTimeout(timer.current);
    if (arrived < task.b) {
      timer.current = window.setTimeout(() => {
        setArrived((n) => n + 1);
        playSound("/audio/sfx_monster_land.mp3");
      }, AUTOPLAY_LAND_MS);
    } else {
      playSound("/audio/sfx_monster_cheer.mp3");
      timer.current = window.setTimeout(() => {
        goNextTask();
      }, AUTOPLAY_NEXT_MS);
    }
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, taskIdx, arrived, autoplay]);

  // Erzaehler-Audio zu Beginn jeder Aufgabe
  useEffect(() => {
    if (phase !== "task") return;
    playSound(`/audio/story_${String(taskIdx + 1).padStart(2, "0")}_${task.a}_${task.b}.mp3`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, taskIdx]);

  // Tastatur- / Fernbedienungssteuerung
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase === "title" && (e.key === "Enter" || e.key === " ")) {
        start();
        return;
      }
      if (phase !== "task") return;
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
        setAutoplay(false);
        if (arrived < task.b) setArrived((n) => n + 1);
        else goNextTask();
      } else if (e.key === "ArrowLeft") {
        setAutoplay(false);
        if (arrived > 0) setArrived((n) => n - 1);
        else goPrevTask();
      } else if (e.key === "p" || e.key === "P") {
        setAutoplay((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, arrived, task, start, goNextTask, goPrevTask]);

  const cells = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) out.push({ x: c, y: r });
    }
    return out;
  }, [rows]);

  if (phase === "title") {
    return (
      <div className="screen" style={{ backgroundImage: `url(${bg})` }} onClick={start}>
        <div className="panel panel-title">
          <div className="plus-badge">+</div>
          <h1>Plus bis 20</h1>
          <p>Neue Aufgaben für Noah – ab Aufgabe 10 mit Zehnerübergang.</p>
          <p className="hint">Klicken, OK drücken oder Leertaste zum Starten</p>
        </div>
      </div>
    );
  }

  const settledCount = task.a + arrived;

  return (
    <div
      className="screen"
      style={{ backgroundImage: `url(${bg})` }}
      onClick={() => {
        setAutoplay(false);
        if (arrived < task.b) setArrived((n) => n + 1);
        else goNextTask();
      }}
    >
      <div className="panel">
        <div className="task-label">
          Aufgabe {taskIdx + 1} von {TASKS.length}
        </div>
        <div className="equation">
          <span className="num">{task.a}</span>
          <span className="op">+</span>
          <span className="num">{task.b}</span>
          <span className="op">=</span>
          <div className="qbox">?</div>
        </div>
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
        >
          {cells.map((_cell, i) => (
            <div className="cell" key={i}>
              {i < settledCount && (
                <img
                  src={icon}
                  alt="Monster"
                  className={i < task.a ? "monster settled" : "monster fly-in"}
                  style={{ animationDelay: `${(i - task.a) * 0.05}s` }}
                />
              )}
            </div>
          ))}
        </div>
        <div className="caption">Es kommen {task.b} dazu. Zähl alle zusammen.</div>
      </div>
      {!autoplay && (
        <div className="controls-hint">← zurück &nbsp;|&nbsp; → weiter &nbsp;|&nbsp; P: Autoplay</div>
      )}
    </div>
  );
}
