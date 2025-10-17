"use client";
import { useEffect, useState, useRef } from "react";
import GameHeader from "../../components/GameHeader";

export default function SnakeGame() {
  const [gridSize, setGridSize] = useState(25);
  const [snake, setSnake] = useState([{ x: 7, y: 7 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [dir, setDir] = useState({ x: 0, y: 1 });
  const [running, setRunning] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [win, setWin] = useState(false);

  const eatSound = useRef(null);
  const gameOverSound = useRef(null);
  const winSound = useRef(null);

  useEffect(() => {
    eatSound.current = new Audio("/sounds/eat.mp3");
    gameOverSound.current = new Audio("/sounds/gameover.wav");
    winSound.current = new Audio("/sounds/win.wav");

    const stopAll = () => {
      [eatSound, gameOverSound, winSound].forEach((r) => {
        if (r.current) {
          r.current.pause();
          r.current.currentTime = 0;
        }
      });
    };

    window.addEventListener("beforeunload", stopAll);
    return () => stopAll();
  }, []);

  const playSound = (ref) => {
    [eatSound, gameOverSound, winSound].forEach((r) => {
      if (r.current && r !== ref) {
        r.current.pause();
        r.current.currentTime = 0;
      }
    });
    if (ref.current) {
      ref.current.pause();
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {});
    }
  };

  useEffect(() => {
    const updateGrid = () => {
      const smaller = Math.min(window.innerWidth, window.innerHeight);
      const grid = Math.floor(smaller / 22);
      setGridSize(Math.max(15, Math.min(35, grid)));
    };
    updateGrid();
    window.addEventListener("resize", updateGrid);
    return () => window.removeEventListener("resize", updateGrid);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowUp" && dir.x !== 1) setDir({ x: -1, y: 0 });
      if (e.key === "ArrowDown" && dir.x !== -1) setDir({ x: 1, y: 0 });
      if (e.key === "ArrowLeft" && dir.y !== 1) setDir({ x: 0, y: -1 });
      if (e.key === "ArrowRight" && dir.y !== -1) setDir({ x: 0, y: 1 });
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dir]);

  useEffect(() => {
    let startX = 0,
      startY = 0;
    const threshold = 30;

    const handleTouchStart = (e) => {
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
    };

    const handleTouchMove = (e) => {
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > threshold && dir.y !== -1) setDir({ x: 0, y: 1 });
        if (dx < -threshold && dir.y !== 1) setDir({ x: 0, y: -1 });
      } else {
        if (dy > threshold && dir.x !== -1) setDir({ x: 1, y: 0 });
        if (dy < -threshold && dir.x !== 1) setDir({ x: -1, y: 0 });
      }
    };

    window.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchmove", handleTouchMove);
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [dir]);

  useEffect(() => {
    if (!running || gameOver || win) return;

    const id = setInterval(() => {
      setSnake((prev) => {
        const head = {
          x: (prev[0].x + dir.x + gridSize) % gridSize,
          y: (prev[0].y + dir.y + gridSize) % gridSize,
        };
        const newSnake = [head, ...prev];

        if (head.x === food.x && head.y === food.y) {
          playSound(eatSound);
          setFood(randomPos());
          setScore((s) => s + 1);
        } else {
          newSnake.pop();
        }

        if (newSnake.length >= gridSize * gridSize * 0.6) {
          setRunning(false);
          setWin(true);
          playSound(winSound);
          return newSnake;
        }

        if (newSnake.slice(1).some((s) => s.x === head.x && s.y === head.y)) {
          setRunning(false);
          setGameOver(true);
          playSound(gameOverSound);
        }

        return newSnake;
      });
    }, 120);

    return () => clearInterval(id);
  }, [dir, food, running, gameOver, win, gridSize]);

  function randomPos() {
    return {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  }

  function restart() {
    setSnake([{ x: 7, y: 7 }]);
    setDir({ x: 0, y: 1 });
    setFood(randomPos());
    setScore(0);
    setGameOver(false);
    setRunning(true);
    setWin(false);
  }

  const moveDir = (x, y) => {
    if (x === -1 && dir.x !== 1) setDir({ x: -1, y: 0 });
    if (x === 1 && dir.x !== -1) setDir({ x: 1, y: 0 });
    if (y === -1 && dir.y !== 1) setDir({ x: 0, y: -1 });
    if (y === 1 && dir.y !== -1) setDir({ x: 0, y: 1 });
  };

  return (
    <main className="h-screen w-screen bg-slate-900 text-white flex flex-col justify-center items-center overflow-hidden relative select-none">
      <GameHeader title="🐍 Snake" />

      <div
        className="rounded-lg relative mt-12 shadow-inner shadow-black touch-none"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
          width: "80vmin",
          height: "80vmin",
          gap: 2,
        }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, i) => {
          const x = Math.floor(i / gridSize);
          const y = i % gridSize;
          const isSnake = snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return (
            <div
              key={i}
              className={`rounded-sm transition-all duration-75 ${
                isSnake
                  ? "bg-emerald-400 shadow-lg shadow-emerald-800/40"
                  : isFood
                  ? "bg-rose-400 shadow-sm shadow-rose-800/40"
                  : "bg-slate-800"
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-6 my-4">
        <button
          onClick={restart}
          className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 transition text-sm"
        >
          Restart
        </button>

        <div className="text-center text-sm text-slate-400 font-medium min-w-[100px]">
          Score:{" "}
          <span className="text-emerald-400 font-semibold text-lg">
            {score}
          </span>
        </div>

        <button
          onClick={() => setRunning((r) => !r)}
          disabled={gameOver || win}
          className={`px-4 py-2 rounded-lg text-sm ${
            gameOver || win
              ? "bg-slate-800 opacity-50 cursor-not-allowed"
              : "bg-slate-700 hover:bg-slate-600"
          }`}
        >
          {running ? "Pause" : "Resume"}
        </button>
      </div>

      {/* On-screen D-Pad */}
      <div className="absolute bottom-4 flex flex-col items-center gap-2 sm:hidden">
        <button
          className="bg-slate-700 w-12 h-12 rounded-lg flex items-center justify-center active:bg-slate-600"
          onClick={() => moveDir(-1, 0)}
        >
          ⬆️
        </button>
        <div className="flex gap-2">
          <button
            className="bg-slate-700 w-12 h-12 rounded-lg flex items-center justify-center active:bg-slate-600"
            onClick={() => moveDir(0, -1)}
          >
            ⬅️
          </button>
          <button
            className="bg-slate-700 w-12 h-12 rounded-lg flex items-center justify-center active:bg-slate-600"
            onClick={() => moveDir(0, 1)}
          >
            ➡️
          </button>
        </div>
        <button
          className="bg-slate-700 w-12 h-12 rounded-lg flex items-center justify-center active:bg-slate-600"
          onClick={() => moveDir(1, 0)}
        >
          ⬇️
        </button>
      </div>

      {(gameOver || win) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="text-4xl font-bold mb-4 animate-bounce drop-shadow-md">
            {win ? "🏆 You Win! 🏆" : "💀 Game Over 💀"}
          </div>
          <button
            onClick={restart}
            className="px-5 py-2 bg-emerald-500 text-white rounded-lg shadow-lg hover:bg-emerald-600 transition"
          >
            Restart
          </button>
        </div>
      )}
    </main>
  );
}
