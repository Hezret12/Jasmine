"use client";

import { useEffect, useRef } from "react";

interface Bubble {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  phaseSpeed: number;
  sway: number;
  alpha: number;
}

const random = (min: number, max: number) => min + Math.random() * (max - min);

/** Rising bubbles drawn over a section. Fills its (relatively positioned) parent. */
export function BubbleField({ density = 40 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !parent || !context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let bubbles: Bubble[] = [];
    let frame = 0;

    const createBubble = (): Bubble => ({
      x: random(0, width),
      y: random(0, height),
      radius: random(1.5, 6),
      speed: random(0.3, 1.1),
      phase: random(0, Math.PI * 2),
      phaseSpeed: random(0.01, 0.03),
      sway: random(0.3, 1.2),
      alpha: random(0.15, 0.5),
    });

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      bubbles = Array.from({ length: density }, createBubble);
      if (reduceMotion) draw();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const bubble of bubbles) {
        bubble.phase += bubble.phaseSpeed;
        const x = bubble.x + Math.sin(bubble.phase) * bubble.sway;
        context.beginPath();
        context.arc(x, bubble.y, bubble.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${bubble.alpha})`;
        context.fill();
        context.strokeStyle = `rgba(255,255,255,${bubble.alpha * 0.6})`;
        context.lineWidth = 0.6;
        context.stroke();

        bubble.y -= bubble.speed;
        if (bubble.y + bubble.radius < 0) {
          bubble.y = height + bubble.radius;
          bubble.x = random(0, width);
        }
      }
    };

    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    resize();

    // Run the animation only while the section is actually on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduceMotion) loop();
    });
    visibility.observe(parent);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
    };
  }, [density]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
