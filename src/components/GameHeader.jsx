"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GameHeader() {
  return (
    <div className="absolute top-4 left-4 z-10">
      <Link
        href="/"
        className="flex items-center gap-2 bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-700/80 transition px-4 py-2 rounded-xl shadow-md backdrop-blur-md border border-slate-700 text-sm md:text-base"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        <span>Back</span>
      </Link>
    </div>
  );
}
