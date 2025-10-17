"use client";
import { useEffect, useRef, useState } from "react";
import GameHeader from "../../components/GameHeader";

export default function RocketLanding() {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState("Landed status unknown");
  const [running, setRunning] = useState(true);
  const [showOverlay, setShowOverlay] = useState(false);
  const [result, setResult] = useState(null);

  const thrustSound = useRef(null);
  const crashSound = useRef(null);
  const winSound = useRef(null);

  useEffect(() => {
    thrustSound.current = new Audio("/sounds/thrust.wav");
    thrustSound.current.volume = 0.4;
    thrustSound.current.loop = true;

    crashSound.current = new Audio("/sounds/crash.wav");
    crashSound.current.volume = 0.7;

    winSound.current = new Audio("/sounds/win.wav");
    winSound.current.volume = 0.7;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    // Resize canvas to fit window
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight - 100;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let rocket = { x: canvas.width / 2, y: 80, vx: 0, vy: 0 };
    let thrust = 0;
    let steer = 0;
    let last = 0;
    let gameOver = false;
    let rafId;

    const padW = 120;
    const padY = canvas.height - 80;
    const padX = canvas.width / 2 - padW / 2;
    const rocketH = 40;
    const gravity = 40;
    const thrustPower = 120;

    // 🌟 Starfield background
    const stars = Array.from({ length: 150 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 30 + 10,
    }));

    function drawStars(ctx, dt) {
      ctx.fillStyle = "#fff";
      stars.forEach((star) => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        star.y += star.speed * dt;
        if (star.y > canvas.height) star.y = 0;
      });
    }

    function handleKey(e) {
      if (gameOver) return;
      if (e.type === "keydown") {
        if (e.key === "ArrowUp") {
          thrust = 1;
          thrustSound.current?.play().catch(() => {});
        }
        if (e.key === "ArrowLeft") steer = -1;
        if (e.key === "ArrowRight") steer = 1;
      } else {
        if (e.key === "ArrowUp") {
          thrust = 0;
          thrustSound.current?.pause();
          thrustSound.current.currentTime = 0;
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") steer = 0;
      }
    }

    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleKey);

    function drawRocket(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(0, -rocketH / 2);
      ctx.lineTo(10, rocketH / 2);
      ctx.lineTo(-10, rocketH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawFlame(ctx, x, y) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y + rocketH / 2);
      ctx.lineTo(x, y + rocketH / 2 + 20 + Math.random() * 10);
      ctx.lineTo(x + 6, y + rocketH / 2);
      ctx.fillStyle = "#ffb347";
      ctx.fill();
    }

    function step(t) {
      if (!running) {
        rafId = requestAnimationFrame(step);
        return;
      }

      if (!last) last = t;
      const dt = (t - last) / 1000;
      last = t;

      rocket.vy += gravity * dt - thrust * thrustPower * dt;
      rocket.vx += steer * 40 * dt;
      rocket.x += rocket.vx * dt;
      rocket.y += rocket.vy * dt;

      if (rocket.x < 10) rocket.x = 10, (rocket.vx = 0);
      if (rocket.x > canvas.width - 10) rocket.x = canvas.width - 10, (rocket.vx = 0);

      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawStars(ctx, dt);

      ctx.fillStyle = "#06b6d4";
      ctx.fillRect(padX, padY, padW, 8);

      drawRocket(ctx, rocket.x, rocket.y);
      if (thrust > 0) drawFlame(ctx, rocket.x, rocket.y);

      const rocketBottom = rocket.y + rocketH / 2;

      // Check collision BEFORE resetting vy
      if (rocketBottom >= padY) {
        gameOver = true;
        setRunning(false);

        // Check vertical speed and horizontal alignment BEFORE clamping
        const safeLandingSpeed = 15; // max safe downward speed
        const withinPadX = rocket.x > padX + 10 && rocket.x < padX + padW - 10;
        const safe = Math.abs(rocket.vy) <= safeLandingSpeed && withinPadX;

        setStatus(safe ? "🟢 Safe Landing! Well done!" : "💥 Crash Landing!");
        setShowOverlay(true);
        setResult(safe ? "win" : "lose");

        // Clamp rocket to pad visually
        rocket.y = padY - rocketH / 2;
        rocket.vy = 0;
        thrustSound.current?.pause();

        if (safe) winSound.current?.play().catch(() => {});
        else crashSound.current?.play().catch(() => {});

        if (safe) animateLanding(ctx, rocket.x, rocket.y);
        else animateExplosion(ctx, rocket.x, rocket.y);
      } else {
        rafId = requestAnimationFrame(step);
      }
    }

    function animateExplosion(ctx, x, y) {
      let radius = 5;
      const explode = () => {
        ctx.fillStyle = `rgba(255,100,0,${1 - radius / 50})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        radius += 3;
        if (radius < 50) requestAnimationFrame(explode);
      };
      explode();
    }

    function animateLanding(ctx, x, y) {
      let glow = 0;
      const glowLoop = () => {
        ctx.shadowColor = "#00ffcc";
        ctx.shadowBlur = glow;
        drawRocket(ctx, x, y);
        glow += 1;
        if (glow < 25) requestAnimationFrame(glowLoop);
      };
      glowLoop();
    }

    rafId = requestAnimationFrame(step);

    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleKey);
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(rafId);
      thrustSound.current?.pause();
    };
  }, [running]);

  return (
    <main className="relative h-screen w-screen bg-slate-900 text-white overflow-hidden">
      <div className="absolute top-0 left-0 w-full z-10 flex flex-col items-center justify-center pt-6">
        <GameHeader title="🚀 Rocket Landing" subtitle="Use ↑ to thrust, ← → to steer" />
        <div className="text-slate-300 mt-2">{status}</div>
      </div>

      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />

      <div className="absolute bottom-6 w-full flex justify-center gap-3 z-20">
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded bg-gradient-to-br from-slate-700 to-slate-600 hover:from-slate-600 hover:to-slate-500 transition"
        >
          Restart
        </button>
        <button
          onClick={() => setRunning((r) => !r)}
          className="px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 transition"
        >
          {running ? "Pause" : "Resume"}
        </button>
      </div>

      {showOverlay && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm z-30 cursor-pointer text-center px-4"
          onClick={() => window.location.reload()}
        >
          {result === "win" ? (
            <>
              <div className="text-5xl font-bold text-emerald-400 animate-bounce leading-tight">
                🚀
              </div>
              <div className="text-5xl font-bold text-emerald-400 animate-bounce leading-tight">
                Successful
              </div>
              <div className="text-5xl font-bold text-emerald-400 animate-bounce leading-tight">
                Landing!
              </div>
            </>
          ) : (
            <div className="text-5xl font-bold text-rose-400 animate-bounce leading-tight">
              💥 Crash!
            </div>
          )}
          <p className="text-slate-300 text-lg mt-4">Click anywhere to restart</p>
        </div>
      )}

    </main>
  );
}
