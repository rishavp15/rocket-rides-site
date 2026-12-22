"use client";

import React, { useEffect, useRef, useState } from "react";

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  perspective?: number;
  scaleOnHover?: number;
  baseRotateX?: number;
  baseRotateY?: number;
}

export function Tilt3D({
  children,
  className = "",
  maxTilt = 6,
  glareOpacity = 0.14,
  perspective = 1100,
  scaleOnHover = 1.015,
  baseRotateX = 0,
  baseRotateY = 0,
}: Tilt3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const targetRef = useRef({
    rx: baseRotateX,
    ry: baseRotateY,
    gx: 50,
    gy: 50,
    hovering: false,
  });
  const currentRef = useRef({
    rx: baseRotateX,
    ry: baseRotateY,
    gx: 50,
    gy: 50,
    scale: 1,
  });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => setReducedMotion(mq.matches || coarse.matches);
    update();
    mq.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let running = true;
    const tick = () => {
      if (!running) return;
      const el = containerRef.current;
      if (el) {
        const t = targetRef.current;
        const c = currentRef.current;
        const ease = 0.12;
        const targetScale = t.hovering ? scaleOnHover : 1;

        c.rx += (t.rx - c.rx) * ease;
        c.ry += (t.ry - c.ry) * ease;
        c.gx += (t.gx - c.gx) * ease;
        c.gy += (t.gy - c.gy) * ease;
        c.scale += (targetScale - c.scale) * ease;

        el.style.transform = `perspective(${perspective}px) rotateX(${c.rx.toFixed(
          2
        )}deg) rotateY(${c.ry.toFixed(2)}deg) scale3d(${c.scale.toFixed(
          4
        )}, ${c.scale.toFixed(4)}, 1)`;
        el.style.setProperty("--glare-x", `${c.gx.toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${c.gy.toFixed(1)}%`);
        el.style.setProperty(
          "--glare-o",
          t.hovering ? String(glareOpacity) : "0"
        );
      }
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [glareOpacity, perspective, reducedMotion, scaleOnHover]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    targetRef.current = {
      rx: baseRotateX + (0.5 - py) * (maxTilt * 2),
      ry: baseRotateY + (px - 0.5) * (maxTilt * 2),
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    };
  }

  function handleMouseLeave() {
    targetRef.current = {
      rx: baseRotateX,
      ry: baseRotateY,
      gx: 50,
      gy: 50,
      hovering: false,
    };
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`preserve-3d relative will-change-transform ${className}`}
      style={
        {
          "--glare-x": "50%",
          "--glare-y": "50%",
          "--glare-o": "0",
        } as React.CSSProperties
      }
    >
      {children}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: "var(--glare-o)",
            background:
              "radial-gradient(circle 340px at var(--glare-x) var(--glare-y), rgba(255,255,255,0.85), transparent 70%)",
          }}
        />
      )}
    </div>
  );
}
