"use client";
import Link from "next/link";

const games = [
  { id: "snake", name: "🐍 Snake" },
  { id: "tictactoe", name: "❌ Tic Tac Toe" },
  { id: "rocket", name: "🚀 Rocket Landing" },
  { id: "maze", name: "🧱 3D Maze Explorer" },
  { id: "dice", name: "🎲 Dice Roller" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <h1 className="text-5xl font-extrabold text-center mb-8">🎮 Mini Game Hub</h1>
        <p className="text-center text-slate-300 mb-8">Pick a game and enjoy — built with Next.js + Tailwind</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {games.map((g) => (
            <Link key={g.id} href={`/${g.id}`} className="group block p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-700 hover:scale-[1.02] transform transition-shadow shadow-lg hover:shadow-2xl">
              {/* <a > */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-semibold">{g.name}</div>
                    <div className="text-slate-400 mt-1">Play now — click to open</div>
                  </div>
                  <div className="text-4xl opacity-90 group-hover:translate-x-1 transform transition">▶</div>
                </div>
              {/* </a> */}
            </Link>
          ))}
        </div>

        <footer className="mt-10 text-center text-slate-400">Built with ❤️</footer>
      </div>
    </main>
  );
}
