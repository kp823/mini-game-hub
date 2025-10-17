"use client";
import { useState, useEffect, useRef } from "react";
import GameHeader from "../../components/GameHeader";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState(null);
  const [animation, setAnimation] = useState("");

  const moveSound = useRef(null);
  const winSound = useRef(null);
  const loseSound = useRef(null);
  const drawSound = useRef(null);

  // 🎵 Load sounds
  useEffect(() => {
    moveSound.current = new Audio("/sounds/move.wav");
    winSound.current = new Audio("/sounds/win.wav");
    loseSound.current = new Audio("/sounds/lose.wav");
    drawSound.current = new Audio("/sounds/draw.wav");
  }, []);

  // 🏁 Check for winner or draw
  useEffect(() => {
    const { winner: result, line } = calcWinner(board);
    if (result && !winner) {
      setWinner(result);
      setWinningLine(line);

      // 🎵 Play sound
      if (result === "X") winSound.current?.play();
      else if (result === "O") loseSound.current?.play();
      else drawSound.current?.play();

      // ✨ Trigger animation
      setAnimation(
        result === "X"
          ? "animate-winPulse"
          : result === "O"
          ? "animate-loseShake"
          : "animate-drawFade"
      );
    }
  }, [board]);

  // 🤖 Computer move (only when game still running)
  useEffect(() => {
    if (!xTurn && !winner) {
      setThinking(true);
      const moveTimeout = setTimeout(() => {
        const move = findBestMove(board);
        if (move !== null && !winner) {
          const nb = [...board];
          nb[move] = "O";
          setBoard(nb);
          moveSound.current?.play();
        }
        setXTurn(true);
        setThinking(false);
      }, 600);

      return () => clearTimeout(moveTimeout);
    }
  }, [xTurn, winner, board]);

  function play(i) {
    if (board[i] || winner || !xTurn) return;
    const nb = [...board];
    nb[i] = "X";
    setBoard(nb);
    moveSound.current?.play();
    setXTurn(false);
  }

  function reset() {
    setBoard(Array(9).fill(null));
    setXTurn(true);
    setWinner(null);
    setWinningLine(null);
    setAnimation("");
  }

  return (
    <main className="h-screen w-full bg-slate-900 text-white flex flex-col items-center justify-center overflow-hidden p-3">
      <div className="w-full max-w-md flex flex-col items-center">
        <GameHeader title="Tic Tac Toe" />

        <div className="mt-3 text-slate-300 text-center text-lg min-h-[40px]">
          {winner
            ? winner === "Draw"
              ? "🤝 It's a draw!"
              : winner === "X"
              ? "🏆 You win!"
              : "💻 Computer wins!"
            : thinking
            ? "💭 Computer is thinking..."
            : `Your Turn: X`}
        </div>

        <div
          className={`grid grid-cols-3 gap-3 w-[90vw] max-w-[300px] aspect-square mx-auto mt-5 transition-all ${animation}`}
        >
          {board.map((v, i) => {
            const isWinning = winningLine?.includes(i);
            return (
              <button
                key={i}
                onClick={() => play(i)}
                disabled={!!v || !!winner || !xTurn}
                className={`flex items-center justify-center text-5xl sm:text-6xl font-bold rounded-xl border-2 border-slate-700 transition-all touch-none select-none active:scale-95
                  ${
                    isWinning
                      ? "bg-emerald-500 text-white scale-105 shadow-xl shadow-emerald-400/50"
                      : v
                      ? v === "X"
                        ? "text-emerald-400 bg-slate-800"
                        : "text-rose-400 bg-slate-800"
                      : "bg-slate-700 hover:bg-slate-600"
                  }`}
              >
                {v}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            onClick={reset}
            className="px-5 py-2 rounded-lg bg-gradient-to-br from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 transition text-lg font-medium"
          >
            🔁 Restart
          </button>
        </div>
      </div>
    </main>
  );
}

// 🧠 Winner logic
function calcWinner(b) {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d])
      return { winner: b[a], line };
  }
  if (b.every(Boolean)) return { winner: "Draw", line: null };
  return { winner: null, line: null };
}

// 🤖 Simple AI: tries to win > block > random
function findBestMove(board) {
  const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);

  // Try to win
  for (const i of empty) {
    const temp = [...board];
    temp[i] = "O";
    if (calcWinner(temp).winner === "O") return i;
  }

  // Try to block
  for (const i of empty) {
    const temp = [...board];
    temp[i] = "X";
    if (calcWinner(temp).winner === "X") return i;
  }

  // Prefer center
  if (empty.includes(4)) return 4;

  // Random fallback
  return empty[Math.floor(Math.random() * empty.length)] ?? null;
}
