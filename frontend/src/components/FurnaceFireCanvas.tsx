"use client";

import { useEffect, useRef } from "react";

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
};

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function FurnaceFireCanvas({ intensity = 1 }: { intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const el: HTMLCanvasElement = canvas;
    const rawContext = el.getContext("2d");
    if (!rawContext) return;
    const gfx: CanvasRenderingContext2D = rawContext;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let frame = 0;
    let raf = 0;
    const embers: Ember[] = [];
    const maxEmbers = Math.floor(90 * intensity);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      el.width = w * dpr;
      el.height = h * dpr;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      gfx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnEmber() {
      if (embers.length >= maxEmbers) return;
      embers.push({
        x: rand(w * 0.05, w * 0.95),
        y: h + rand(0, 40),
        vx: rand(-0.35, 0.35),
        vy: rand(-1.8, -0.6) * intensity,
        life: 0,
        maxLife: rand(80, 180),
        size: rand(1, 2.8),
        hue: rand(18, 42),
      });
    }

    function drawFlameBase(t: number) {
      const baseY = h * 0.92;
      const grd = gfx.createLinearGradient(0, baseY - 120, 0, h);
      grd.addColorStop(0, "rgba(239, 68, 68, 0)");
      grd.addColorStop(0.35, "rgba(249, 115, 22, 0.12)");
      grd.addColorStop(0.65, "rgba(251, 146, 60, 0.22)");
      grd.addColorStop(1, "rgba(220, 38, 38, 0.35)");
      gfx.fillStyle = grd;
      gfx.fillRect(0, baseY - 120, w, h - baseY + 120);

      gfx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 5; i++) {
        gfx.beginPath();
        const cx = w * (0.12 + i * 0.19);
        const wave = Math.sin(t * 0.002 + i * 1.3) * 18;
        const fh = 55 + Math.sin(t * 0.003 + i) * 22;
        gfx.moveTo(cx - 40, baseY);
        gfx.quadraticCurveTo(cx + wave, baseY - fh, cx + 40, baseY);
        const flame = gfx.createLinearGradient(cx, baseY - fh, cx, baseY);
        flame.addColorStop(0, `rgba(254, 243, 199, ${0.08 + i * 0.015})`);
        flame.addColorStop(0.45, `rgba(249, 115, 22, ${0.14 + i * 0.02})`);
        flame.addColorStop(1, "rgba(220, 38, 38, 0.02)");
        gfx.fillStyle = flame;
        gfx.fill();
      }
      gfx.globalCompositeOperation = "source-over";
    }

    function tick() {
      frame++;
      gfx.clearRect(0, 0, w, h);

      drawFlameBase(frame);

      if (frame % 3 === 0) spawnEmber();

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]!;
        e.life++;
        e.x += e.vx + Math.sin((e.life + i) * 0.08) * 0.15;
        e.y += e.vy;
        e.vy *= 0.998;

        const alpha = 1 - e.life / e.maxLife;
        if (alpha <= 0 || e.y < h * 0.15) {
          embers.splice(i, 1);
          continue;
        }

        gfx.beginPath();
        gfx.arc(e.x, e.y, e.size * alpha, 0, Math.PI * 2);
        gfx.fillStyle = `hsla(${e.hue}, 95%, 58%, ${alpha * 0.85})`;
        gfx.fill();

        gfx.beginPath();
        gfx.arc(e.x, e.y, e.size * alpha * 2.5, 0, Math.PI * 2);
        gfx.fillStyle = `hsla(${e.hue}, 100%, 65%, ${alpha * 0.15})`;
        gfx.fill();
      }

      const vignette = gfx.createRadialGradient(w / 2, h, w * 0.2, w / 2, h, w * 0.85);
      vignette.addColorStop(0, "rgba(249, 115, 22, 0.06)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0)");
      gfx.fillStyle = vignette;
      gfx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [intensity]);

  return <canvas ref={canvasRef} className="furnace-fire-canvas" aria-hidden />;
}
