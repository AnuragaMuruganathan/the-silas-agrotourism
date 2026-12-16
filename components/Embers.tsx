"use client";
import { useEffect, useRef } from "react";

/* The bonfire in camp.webp, as fractions of the image, and how the photo is cropped. */
const IMG = { w: 1920, h: 1110 };
const FIRE = { x: 0.5224, y: 0.508 };
const CROP_X = 0.42;

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number; seed: number };

/** Sparks lifting off the real bonfire. Runs only while the camp is in view. */
export default function Embers({ on }: { on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!on || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, fx = 0, fy = 0, unit = 0;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.max(w / IMG.w, h / IMG.h);
      unit = IMG.h * s;
      fx = (w - IMG.w * s) * CROP_X + IMG.w * s * FIRE.x;
      fy = (h - unit) / 2 + unit * FIRE.y;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    const sparks: Spark[] = [];
    let raf = 0, last = performance.now(), due = 0, visible = true;
    const draw = (now: number) => {
      raf = visible ? requestAnimationFrame(draw) : 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      due -= dt;
      if (due <= 0 && sparks.length < 26) {
        due = 0.05 + Math.random() * 0.16;
        sparks.push({
          x: fx + (Math.random() - 0.5) * unit * 0.016, y: fy,
          vx: (Math.random() - 0.35) * unit * 0.03, vy: -unit * (0.07 + Math.random() * 0.1),
          age: 0, life: 1.6 + Math.random() * 2.2, r: 0.8 + Math.random() * 1.2, seed: Math.random() * 9,
        });
      }
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.age += dt;
        if (p.age > p.life) { sparks.splice(i, 1); continue; }
        const k = p.age / p.life;
        p.x += (p.vx + Math.sin(p.age * 3 + p.seed) * unit * 0.014) * dt;
        p.y += p.vy * (1 - k * 0.55) * dt;
        const a = Math.min(1, p.age * 8) * (1 - k) * (0.75 + 0.25 * Math.sin(p.age * 17 + p.seed));
        ctx.fillStyle = `rgb(255 ${Math.round(190 - 90 * k)} ${Math.round(90 - 60 * k)} / ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 - k * 0.5), 0, 6.283);
        ctx.fill();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = performance.now();
      if (visible && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      ctx.clearRect(0, 0, w, h);
    };
  }, [on]);
  return <canvas ref={ref} className="embers" aria-hidden="true" />;
}
