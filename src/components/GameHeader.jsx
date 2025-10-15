"use client";
import Link from "next/link";

export default function GameHeader({ title, subtitle }) {
  return (
    <div className="absolute top-4 w-full flex justify-center items-center z-10">
      <div className="flex items-center justify-center gap-6 bg-slate-800/60 px-6 py-2 rounded-2xl backdrop-blur-md shadow-lg border border-slate-700">
        <Link
          href="/"
          className="text-slate-400 hover:text-white text-sm font-medium transition"
        >
          ⬅ Back
        </Link>
        <h1 className="text-xl md:text-2xl font-bold text-emerald-400 drop-shadow-lg tracking-wide">
          {title}
        </h1>
        <Link
          href="/"
          className="text-slate-400 hover:text-white text-sm font-medium transition"
        >
          Mini Game Hub 🎮
        </Link>
      </div>
    </div>
  );
}
