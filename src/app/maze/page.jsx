"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import GameHeader from "../../components/GameHeader";

export default function MazeExplorer3D() {
  const canvasRef = useRef();
  const joystickRef = useRef();
  const joystickHandleRef = useRef();
  const [won, setWon] = useState(false);

  const winSound = useRef(null);

  useEffect(() => {
    winSound.current = new Audio("/sounds/win.wav");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1a);

    const camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 1000);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(20, 40, 20);
    scene.add(ambient, dirLight);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0x111827 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Maze setup
    const maze = [
      [1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1],
      [1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1],
      [1,0,1,1,1,1,1,0,1,1,1,0,1,0,1,1,1,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,1],
      [1,1,1,1,1,0,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1],
      [1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,1],
      [1,0,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
      [1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
      [1,0,1,1,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1],
      [1,0,0,0,0,0,1,0,1,0,0,0,1,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,0,1,0,1,1,1,0,1,1,1,1,1,1,1,0,1],
      [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
      [1,0,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1],
      [1,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,1],
      [1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,0,1,1,0,1],
      [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,0,0,1],
      [1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1],
    ];

    const cell = 3;
    const startX = -((maze[0].length - 1) * cell) / 2;
    const startZ = -((maze.length - 1) * cell) / 2;

    const wallGeo = new THREE.BoxGeometry(cell, 3, cell);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const walls = [];
    maze.forEach((row, z) => {
      row.forEach((v, x) => {
        if (v === 1) {
          const wall = new THREE.Mesh(wallGeo, wallMat);
          wall.position.set(startX + x * cell, 1.5, startZ + z * cell);
          scene.add(wall);
          walls.push(wall);
        }
      });
    });

    const entryPos = { x: 1, z: -2 };
    const exitPos = { x: 19, z: 21 };

    const ringGeo = new THREE.TorusGeometry(1.5, 0.15, 16, 100);
    const entryMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x3b82f6, emissiveIntensity: 1.2 });
    const exitMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.3 });
    const entryRing = new THREE.Mesh(ringGeo, entryMat);
    const exitRing = new THREE.Mesh(ringGeo, exitMat);
    entryRing.rotation.x = Math.PI / 2;
    exitRing.rotation.x = Math.PI / 2;
    entryRing.position.set(startX + entryPos.x * cell, 1.2, startZ + entryPos.z * cell);
    exitRing.position.set(startX + exitPos.x * cell, 1.2, startZ + exitPos.z * cell);
    scene.add(entryRing, exitRing);

    const entryLight = new THREE.PointLight(0x3b82f6, 1.5, 6);
    const exitLight = new THREE.PointLight(0x22c55e, 1.8, 8);
    entryLight.position.copy(entryRing.position);
    exitLight.position.copy(exitRing.position);
    scene.add(entryLight, exitLight);

    // Player
    const player = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.3 })
    );
    player.position.set(startX + entryPos.x * cell, 0.6, startZ + entryPos.z * cell - 2);
    scene.add(player);

    // Keyboard & joystick
    const keys = {};
    const joystick = { x: 0, y: 0 };
    let entryActivated = false;

    window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
    window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

    function checkCollision(nextPos) {
      const playerBox = new THREE.Box3().setFromCenterAndSize(nextPos, new THREE.Vector3(1.2, 1.2, 1.2));
      return walls.some((wall) => playerBox.intersectsBox(new THREE.Box3().setFromObject(wall)));
    }

    function checkEnter(pos) {
      const doorBox = new THREE.Box3().setFromCenterAndSize(entryRing.position, new THREE.Vector3(2.2, 2.2, 2.2));
      return doorBox.containsPoint(pos);
    }

    function checkWin(pos) {
      const doorBox = new THREE.Box3().setFromCenterAndSize(exitRing.position, new THREE.Vector3(2.2, 2.2, 2.2));
      return doorBox.containsPoint(pos);
    }

    function updateJoystickPosition(touch) {
      const rect = joystickRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = touch.clientX - centerX;
      let dy = touch.clientY - centerY;
      const maxRadius = rect.width / 2;

      dx = Math.max(-maxRadius, Math.min(dx, maxRadius));
      dy = Math.max(-maxRadius, Math.min(dy, maxRadius));

      const sensitivity = 1.8; // increase responsiveness
      joystick.x = (dx / maxRadius) * sensitivity;
      joystick.y = (dy / maxRadius) * sensitivity;

      const length = Math.sqrt(joystick.x * joystick.x + joystick.y * joystick.y);
      if (length > 1.5) {
        joystick.x /= length / 1.5;
        joystick.y /= length / 1.5;
      }

      if (joystickHandleRef.current) {
        joystickHandleRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    }

    function resetJoystick() {
      joystick.x = 0;
      joystick.y = 0;
      if (joystickHandleRef.current) joystickHandleRef.current.style.transform = `translate(0px,0px)`;
    }

    // Touch joystick
    if (joystickRef.current) {
      joystickRef.current.addEventListener("touchstart", (e) => updateJoystickPosition(e.touches[0]));
      joystickRef.current.addEventListener("touchmove", (e) => {
        e.preventDefault();
        updateJoystickPosition(e.touches[0]);
      }, { passive: false });
      joystickRef.current.addEventListener("touchend", resetJoystick);
    }

    const speed = 8;

    let last = 0;
    function animate(t) {
      if (!last) last = t;
      const dt = (t - last) / 1000;
      last = t;

      const move = new THREE.Vector3();

      // Keyboard input
      if (keys["w"] || keys["arrowup"]) move.z -= speed * dt;
      if (keys["s"] || keys["arrowdown"]) move.z += speed * dt;
      if (keys["a"] || keys["arrowleft"]) move.x -= speed * dt;
      if (keys["d"] || keys["arrowright"]) move.x += speed * dt;

      // Joystick input
      move.x += joystick.x * speed * dt;
      move.z += joystick.y * speed * dt;

      const nextPos = player.position.clone().add(move);
      if (!checkCollision(nextPos)) player.position.copy(nextPos);

      // Entry detection
      if (!entryActivated && checkEnter(player.position)) {
        entryActivated = true;
        scene.remove(entryRing);
      }

      // Exit detection
      if (entryActivated && !won && checkWin(player.position)) {
        setWon(true);
        exitRing.material.color.set(0xfacc15);
        exitRing.material.emissive.set(0xfbbf24);
        winSound.current?.play().catch(() => {});
      }

      // Camera follow
      camera.position.lerp(new THREE.Vector3(player.position.x, 15, player.position.z + 20), 0.1);
      camera.lookAt(player.position.x, 1, player.position.z);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    const raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [won]);

  return (
    <main className="w-screen h-screen overflow-hidden relative bg-slate-900 text-white">
      <GameHeader
        title="🧱 3D Maze Explorer"
        subtitle="Use WASD / Arrow Keys or joystick — Enter blue portal to start, reach green portal to win!"
      />

      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />

      {/* Mobile Joystick */}
      <div
        ref={joystickRef}
        className="absolute bottom-6 left-6 w-24 h-24 bg-slate-700/50 rounded-full touch-none"
      >
        <div
          ref={joystickHandleRef}
          className="w-12 h-12 bg-emerald-400/70 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        />
      </div>

      {/* Overlay for Win */}
      {won && (
        <div
          className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-30 cursor-pointer"
          onClick={() => window.location.reload()} // restart on click
        >
          <h2 className="text-5xl font-bold text-amber-300 mb-3 animate-bounce">
            🎉 You Escaped!
          </h2>
          <p className="text-slate-200 text-lg">Click anywhere to restart</p>
        </div>
      )}
    </main>
  );
}
