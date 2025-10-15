"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import GameHeader from "../../components/GameHeader";

export default function MazeExplorer3D() {
  const canvasRef = useRef();
  const [gameStarted, setGameStarted] = useState(false);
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

    // Maze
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

    // Walls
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

    // Entry and Exit Rings
    const entryPos = { x: 1, z: -2 }; // outside top
    const exitPos = { x: 19, z: 21 }; // outside bottom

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

    // Player ball
    const player = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.3 })
    );
    player.position.set(startX + entryPos.x * cell, 0.6, startZ + entryPos.z * cell - 2); // visible in front
    scene.add(player);

    const keys = {};
    window.addEventListener("keydown", (e) => (keys[e.key.toLowerCase()] = true));
    window.addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));

    const speed = 6;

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

    let last = 0;
    // Add a flag to track if entry ring is active
    let entryActivated = false;

    function animate(t) {
      if (!last) last = t;
      const dt = (t - last) / 1000;
      last = t;

      const move = new THREE.Vector3();
      if (keys["w"] || keys["arrowup"]) move.z -= speed * dt;
      if (keys["s"] || keys["arrowdown"]) move.z += speed * dt;
      if (keys["a"] || keys["arrowleft"]) move.x -= speed * dt;
      if (keys["d"] || keys["arrowright"]) move.x += speed * dt;

      const nextPos = player.position.clone().add(move);
      if (!checkCollision(nextPos)) player.position.copy(nextPos);

      // ENTRY DETECTION
      if (!entryActivated && checkEnter(player.position)) {
        entryActivated = true;
        scene.remove(entryRing); // Remove ring mesh completely
        entryRing.geometry.dispose(); // Clean up geometry
        entryRing.material.dispose(); // Clean up material
        // entryRing = null; // Stop referencing it

        // Optional: small flash/light effect
        const flash = new THREE.PointLight(0x60a5fa, 2, 8);
        flash.position.copy(player.position);
        scene.add(flash);
        setTimeout(() => scene.remove(flash), 500);
      }

      // EXIT DETECTION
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
  }, [gameStarted, won]);

  return (
    <main className="w-screen h-screen overflow-hidden relative bg-slate-900 text-white">
      <GameHeader
        title="3D Maze Explorer"
        subtitle="Use WASD / Arrow Keys — Enter blue portal to start, reach green portal to win!"
      />
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
      {won && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-md text-white">
          <h2 className="text-5xl font-bold text-amber-300 mb-3 animate-bounce">🎉 You Escaped!</h2>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-lg font-semibold"
          >
            Play Again
          </button>
        </div>
      )}
    </main>
  );
}
