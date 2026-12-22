"use client";

import React, { useEffect, useRef } from "react";

interface Particle3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  speedZ: number;
}

export function HeroDepthCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animId = 0;
    let gridOffset = 0;
    const mouse = { tx: 0, ty: 0, cx: 0, cy: 0 };

    const particles: Particle3D[] = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 900,
      z: Math.random() * 1100 + 100,
      radius: Math.random() * 1.8 + 0.8,
      color: i % 2 === 0 ? "24, 228, 132" : "56, 189, 248",
      speedZ: Math.random() * 0.85 + 0.35,
    }));

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e: PointerEvent) {
      if (reducedMotion || !width || !height) return;
      mouse.tx = (e.clientX / width - 0.5) * 28;
      mouse.ty = (e.clientY / height - 0.5) * 14;
    }

    function drawFrame() {
      if (!ctx || !width || !height) return;
      ctx.clearRect(0, 0, width, height);

      mouse.cx += (mouse.tx - mouse.cx) * 0.05;
      mouse.cy += (mouse.ty - mouse.cy) * 0.05;

      const horizonY = height * 0.56 + mouse.cy * 0.4;
      const vanishX = width * 0.62 + mouse.cx;

      // 3D perspective floor grid
      ctx.save();
      const gridLines = 18;
      for (let i = -gridLines; i <= gridLines; i++) {
        const spread = i * 110;
        const alpha = Math.max(0.015, 0.09 - Math.abs(i) * 0.004);
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vanishX + spread * 0.08, horizonY);
        ctx.lineTo(vanishX + spread * 2.1, height + 40);
        ctx.stroke();
      }

      if (!reducedMotion) {
        gridOffset = (gridOffset + 0.35) % 40;
      }

      for (let row = 0; row < 12; row++) {
        const progress = (row * 40 + gridOffset) / 480;
        const eased = progress * progress;
        const y = horizonY + eased * (height - horizonY + 30);
        const alpha = Math.min(0.11, eased * 0.14);
        ctx.strokeStyle = `rgba(24, 228, 132, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 3D depth particles
      const focal = 420;
      for (const p of particles) {
        if (!reducedMotion) {
          p.z -= p.speedZ;
          if (p.z <= 40) {
            p.z = 1150;
            p.x = (Math.random() - 0.5) * 1800;
            p.y = (Math.random() - 0.5) * 900;
          }
        }

        const scale = focal / (focal + p.z);
        const sx = width * 0.5 + (p.x - mouse.cx * 2.2) * scale;
        const sy = height * 0.45 + (p.y - mouse.cy * 2.2) * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
          continue;
        }

        const alpha = Math.min(0.55, (1 - p.z / 1200) * 0.65);
        const r = Math.max(0.6, p.radius * scale * 2.1);

        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(3)})`;
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        animId = requestAnimationFrame(drawFrame);
      }
    }

    resize();
    drawFrame();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
    />
  );
}
