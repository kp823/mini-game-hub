"use client";
import { useState } from "react";
import GameHeader from "../../components/GameHeader";

export default function DiceDuel() {
  const [values, setValues] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [cpuScore, setCpuScore] = useState(0);
  const [message, setMessage] = useState("🎲 Your turn!");
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);

  const rollDice = () => Math.floor(Math.random() * 6) + 1;

  async function rollTurn(player = "you") {
    if (gameOver) return;

    setRolling(true);
    new Audio("/sounds/draw.wav").play();

    await new Promise((r) => setTimeout(r, 800));

    const dice = [rollDice(), rollDice()];
    const total = dice[0] + dice[1];
    setValues(dice);

    if (player === "you") {
      const newScore = playerScore + total;
      setPlayerScore(newScore);
      setMessage(`You rolled ${dice.join(" + ")} = ${total}`);

      if (newScore >= 30) {
        new Audio("/sounds/win.wav").play();
        setWinner("you");
        setMessage("🎉 You Win!");
        setGameOver(true);
        setRolling(false);
        return;
      }

      if (dice[0] === dice[1]) {
        setMessage(`🎁 Double ${dice[0]}! You get a bonus turn!`);
        setRolling(false);
        return;
      }

      setTimeout(() => cpuTurn(), 1200);
    }

    if (player === "cpu") {
      const newScore = cpuScore + total;
      setCpuScore(newScore);
      setMessage(`💻 CPU rolled ${dice.join(" + ")} = ${total}`);

      if (newScore >= 30) {
        new Audio("/sounds/win.wav").play();
        setWinner("cpu");
        setMessage("💻 CPU Wins!");
        setGameOver(true);
        setRolling(false);
        return;
      }

      if (dice[0] === dice[1]) {
        setMessage(`💻 CPU got doubles (${dice[0]}). Bonus turn!`);
        setTimeout(() => rollTurn("cpu"), 1000);
      } else {
        setMessage("🎲 Your turn!");
      }
    }

    setRolling(false);
  }

  function cpuTurn() {
    rollTurn("cpu");
  }

  function restart() {
    setValues([1, 1]);
    setPlayerScore(0);
    setCpuScore(0);
    setGameOver(false);
    setWinner(null);
    setMessage("🎲 Your turn!");
  }

  return (
    <main className="relative min-h-screen p-4 sm:p-6 bg-slate-900 text-white flex flex-col items-center overflow-hidden">
      <GameHeader
          title="🎲 Dice Roller"
          subtitle="🎯 First to reach 30 points wins!"
        />
      <div className="w-full max-w-3xl text-center mt-15">
        

        <div className="text-lg text-slate-300 my-2 sm:my-4">{message}</div>

        {/* Dice Display */}
        <div className="flex justify-center gap-4 sm:gap-6 my-4 flex-wrap">
          {values.map((v, i) => (
            <div
              key={i}
              className={`flex items-center justify-center rounded-2xl border-2 border-slate-700 shadow-md 
                bg-slate-800 text-4xl sm:text-5xl font-bold
                ${rolling ? "animate-bounce scale-110" : "transition-transform duration-300 scale-100"}
                w-[clamp(60px,12vw,100px)] h-[clamp(60px,12vw,100px)]`}
            >
              {v}
            </div>
          ))}
        </div>

        {/* Scoreboard */}
        <div className="text-slate-400 text-lg sm:text-xl mb-4 flex justify-center gap-6 flex-wrap">
          🧍‍♂️ You: <span className="text-white font-semibold">{playerScore}</span>
          💻 CPU: <span className="text-white font-semibold">{cpuScore}</span>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-3 flex-wrap mb-4">
          {!gameOver && (
            <button
              onClick={() => rollTurn("you")}
              disabled={rolling}
              className="px-6 py-2 rounded-lg bg-gradient-to-br from-indigo-700 to-indigo-600
                hover:from-indigo-600 hover:to-indigo-500 disabled:opacity-50 font-semibold text-lg sm:text-xl transition"
            >
              Roll Dice 🎲
            </button>
          )}
          <button
            onClick={restart}
            className="px-6 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 font-semibold text-lg sm:text-xl transition"
          >
            Restart
          </button>
        </div>
      </div>

      {/* Win/Lose Overlay */}
      {gameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center 
          bg-black/80 backdrop-blur-sm text-center animate-fadeIn z-20">
          <h2
            className={`text-5xl sm:text-6xl font-bold mb-4 drop-shadow-lg 
              ${winner === "you" ? "text-emerald-400 animate-pulse" : "text-rose-400 animate-pulse"}`}
          >
            {winner === "you" ? "🎉 You Win!" : "💻 CPU Wins!"}
          </h2>
          <button
            onClick={restart}
            className="mt-2 px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-lg sm:text-xl font-semibold transition"
          >
            Play Again 🔁
          </button>
        </div>
      )}
    </main>
  );
}
