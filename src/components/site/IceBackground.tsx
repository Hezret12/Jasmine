"use client";

import { useEffect, useRef } from "react";

import { useBackgroundMode } from "@/hooks/use-background-mode";
import { useTheme } from "@/hooks/use-theme";
import type { Theme } from "@/lib/theme";

/**
 * Full-viewport animated backdrop for the public site's "glass" mode. Two
 * stacked canvases keep it cheap: a chilled steel surface with lemon slices,
 * mint leaves and condensation is painted once, and only the transparent layer
 * above it (melting ice cubes, running droplets) is redrawn while animating.
 */

interface IceCube {
  x: number;
  y: number;
  size: number;
  rotation: number;
  melt: number;
  meltSpeed: number;
  wobble: number;
  wobbleSpeed: number;
}

interface Droplet {
  baseX: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  phaseSpeed: number;
  sway: number;
  trail: number;
}

interface Palette {
  steel: [string, string, string];
  vignette: string;
  trail: string;
  /** Opacity of the lemon slices and mint leaves. */
  garnish: number;
  /** Opacity of the ice cubes. */
  ice: number;
}

// The dark theme dims the bright garnish and ice so light text on top stays readable.
const PALETTE: Record<Theme, Palette> = {
  light: { steel: ["#D9DFE3", "#BDC5CA", "#AAB4BB"], vignette: "rgba(80,95,105,0.2)", trail: "120,140,150", garnish: 1, ice: 1 },
  dark: { steel: ["#1C2925", "#141E1B", "#0D1513"], vignette: "rgba(0,0,0,0.4)", trail: "150,180,170", garnish: 0.3, ice: 0.35 },
};

const TAU = Math.PI * 2;
const random = (min: number, max: number) => min + Math.random() * (max - min);

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawDroplet(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  const body = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, radius * 0.05, x, y, radius);
  body.addColorStop(0, "rgba(240,245,247,0.6)");
  body.addColorStop(0.45, "rgba(150,170,178,0.22)");
  body.addColorStop(1, "rgba(80,96,104,0.5)");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = "rgba(40,54,60,0.3)";
  ctx.lineWidth = Math.max(0.5, radius * 0.08);
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.96, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.32, y - radius * 0.34, radius * 0.24, radius * 0.14, -0.6, 0, TAU);
  ctx.fill();
}

function drawSteel(ctx: CanvasRenderingContext2D, width: number, height: number, theme: Theme) {
  const { steel, vignette } = PALETTE[theme];
  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, steel[0]);
  base.addColorStop(0.5, steel[1]);
  base.addColorStop(1, steel[2]);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Brushed-metal streaks.
  for (let i = 0; i < 70; i++) {
    const length = random(80, 260);
    ctx.save();
    ctx.translate(random(0, width), random(0, height));
    ctx.rotate(random(-0.5, 0.5));
    const streak = ctx.createLinearGradient(-length / 2, 0, length / 2, 0);
    streak.addColorStop(0, "rgba(0,0,0,0)");
    streak.addColorStop(0.5, Math.random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(120,130,138,0.05)");
    streak.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = streak;
    ctx.fillRect(-length / 2, -2, length, 4);
    ctx.restore();
  }

  const shade = ctx.createRadialGradient(
    width * 0.4,
    height * 0.4,
    Math.min(width, height) * 0.2,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.75,
  );
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, vignette);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

function drawLemonSlice(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(random(0, TAU));

  ctx.fillStyle = "rgba(120,110,70,0.18)";
  ctx.beginPath();
  ctx.ellipse(3, 4, radius, radius * 0.95, 0, 0, TAU);
  ctx.fill();

  const flesh = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius);
  flesh.addColorStop(0, "#FFE066");
  flesh.addColorStop(0.7, "#FFD200");
  flesh.addColorStop(1, "#F7C030");
  ctx.fillStyle = flesh;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = "rgba(230,180,0,0.5)";
  ctx.lineWidth = 1;
  for (let segment = 0; segment < 8; segment++) {
    const angle = (segment / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * radius * 0.92, Math.sin(angle) * radius * 0.92);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(200,150,0,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(-radius * 0.3, -radius * 0.3, radius * 0.25, radius * 0.12, -0.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawMintLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(random(-0.6, 0.6));

  ctx.fillStyle = "rgba(60,80,40,0.15)";
  ctx.beginPath();
  ctx.ellipse(2, 3, size * 0.5, size * 0.9, 0, 0, TAU);
  ctx.fill();

  const blade = ctx.createLinearGradient(0, -size, 0, size);
  blade.addColorStop(0, "#7CB342");
  blade.addColorStop(1, "#4E8728");
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.6, -size * 0.6, size * 0.6, size * 0.6, 0, size);
  ctx.bezierCurveTo(-size * 0.6, size * 0.6, -size * 0.6, -size * 0.6, 0, -size);
  ctx.fill();

  ctx.strokeStyle = "rgba(40,70,20,0.6)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(0, size);
  ctx.stroke();
  for (let vein = 1; vein <= 3; vein++) {
    const veinY = -size + (vein * size) / 2;
    ctx.beginPath();
    ctx.moveTo(0, veinY);
    ctx.quadraticCurveTo(size * 0.3, veinY + size * 0.1, size * 0.45, veinY + size * 0.18);
    ctx.moveTo(0, veinY);
    ctx.quadraticCurveTo(-size * 0.3, veinY + size * 0.1, -size * 0.45, veinY + size * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIceCube(ctx: CanvasRenderingContext2D, cube: IceCube, offsetX: number) {
  const { size, melt } = cube;
  const side = size * (1 - melt * 0.35);
  const corner = 4 + melt * 14;

  ctx.save();
  ctx.translate(cube.x + offsetX, cube.y);
  ctx.rotate(cube.rotation + Math.sin(cube.wobble) * 0.02);

  // Meltwater puddle that grows as the cube shrinks.
  const puddleRadius = size * 0.7 * (0.3 + melt * 0.9);
  const puddle = ctx.createRadialGradient(0, size * 0.5, 0, 0, size * 0.5, puddleRadius);
  puddle.addColorStop(0, `rgba(180,210,225,${0.05 + melt * 0.18})`);
  puddle.addColorStop(1, "rgba(180,210,225,0)");
  ctx.fillStyle = puddle;
  ctx.beginPath();
  ctx.ellipse(0, size * 0.5, puddleRadius, puddleRadius * 0.4, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = "rgba(90,110,120,0.18)";
  roundedRect(ctx, -side / 2 + 4, -side / 2 + 5, side, side, corner);
  ctx.fill();

  const ice = ctx.createLinearGradient(-side / 2, -side / 2, side / 2, side / 2);
  ice.addColorStop(0, "rgba(255,255,255,0.85)");
  ice.addColorStop(0.5, "rgba(225,240,248,0.7)");
  ice.addColorStop(1, "rgba(200,222,235,0.6)");
  ctx.fillStyle = ice;
  roundedRect(ctx, -side / 2, -side / 2, side, side, corner);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.15)";
  roundedRect(ctx, -side / 2 + 3, -side / 2 + 3, side - 6, side - 6, Math.max(0, corner - 2));
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath();
  ctx.ellipse(-side * 0.25, -side * 0.28, side * 0.18, side * 0.08, -0.5, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 1.5;
  roundedRect(ctx, -side / 2, -side / 2, side, side, corner);
  ctx.stroke();
  ctx.restore();
}

/** Animating ~30 times a second is indistinguishable for this slow motion and halves the work. */
const FRAME_INTERVAL = 1000 / 30;
/** Above this pixel density the extra sharpness is invisible on a soft backdrop but costs a lot of fill. */
const MAX_PIXEL_RATIO = 1.5;

function IceCanvas({ theme }: { theme: Theme }) {
  const backdropRef = useRef<HTMLCanvasElement>(null);
  const motionRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const backdrop = backdropRef.current;
    const motion = motionRef.current;
    const backdropContext = backdrop?.getContext("2d");
    const context = motion?.getContext("2d");
    if (!backdrop || !motion || !backdropContext || !context) return;

    // Phones and reduced-motion users get the still scene: no per-frame work at all.
    const animate =
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(min-width: 768px)").matches;
    let width = 0;
    let height = 0;
    let cubes: IceCube[] = [];
    let droplets: Droplet[] = [];
    let frame = 0;
    let lastPaint = 0;

    const createCube = (): IceCube => ({
      x: random(width * 0.05, width * 0.7),
      y: random(height * 0.1, height * 0.9),
      size: random(40, 80),
      rotation: random(-0.4, 0.4),
      melt: 0,
      meltSpeed: random(0.0016, 0.004),
      wobble: random(0, TAU),
      wobbleSpeed: random(0.006, 0.016),
    });

    const createDroplet = (fromTop: boolean): Droplet => {
      const radius = random(5, 12);
      return {
        baseX: random(0, width),
        y: fromTop ? -radius : -random(0, height),
        radius,
        speed: random(0.24, 1.2) + radius * 0.04,
        phase: random(0, TAU),
        phaseSpeed: random(0.008, 0.024),
        sway: random(0.4, 1.6),
        trail: random(50, 160),
      };
    };

    /** The still part of the scene — painted once per resize / theme change, never per frame. */
    const paintBackdrop = () => {
      drawSteel(backdropContext, width, height, theme);
      backdropContext.globalAlpha = PALETTE[theme].garnish;
      for (let i = 0; i < 4; i++) {
        drawLemonSlice(backdropContext, random(width * 0.05, width * 0.45), random(height * 0.1, height * 0.9), random(28, 46));
      }
      for (let i = 0; i < 10; i++) drawMintLeaf(backdropContext, random(0, width * 0.5), random(0, height), random(14, 26));
      backdropContext.globalAlpha = 1;
      const condensation = Math.floor((width * height) / 1500);
      for (let i = 0; i < condensation; i++) {
        drawDroplet(backdropContext, random(0, width), random(0, height), 1.1 + Math.random() * 3.4);
      }
    };

    const buildScene = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      width = window.innerWidth;
      height = window.innerHeight;
      for (const [canvas, ctx] of [
        [backdrop, backdropContext],
        [motion, context],
      ] as const) {
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }

      paintBackdrop();
      cubes = Array.from({ length: Math.max(7, Math.floor(width / 240)) }, () => ({ ...createCube(), melt: Math.random() }));
      droplets = Array.from({ length: Math.max(14, Math.floor(width / 44)) }, () => createDroplet(false));
    };

    /** The moving part: melting ice cubes and running droplets on a transparent layer. */
    const drawMotion = () => {
      context.clearRect(0, 0, width, height);

      context.globalAlpha = PALETTE[theme].ice;
      for (const cube of cubes) {
        cube.wobble += cube.wobbleSpeed;
        drawIceCube(context, cube, Math.sin(cube.wobble) * 2);
        cube.melt += cube.meltSpeed;
        if (cube.melt >= 1) Object.assign(cube, createCube());
      }
      context.globalAlpha = 1;

      for (const droplet of droplets) {
        droplet.phase += droplet.phaseSpeed;
        const x = droplet.baseX + Math.sin(droplet.phase) * droplet.sway;
        const trailTop = droplet.y - droplet.trail;
        const trail = context.createLinearGradient(x, trailTop, x, droplet.y);
        trail.addColorStop(0, `rgba(${PALETTE[theme].trail},0)`);
        trail.addColorStop(1, `rgba(${PALETTE[theme].trail},0.2)`);
        context.fillStyle = trail;
        roundedRect(context, x - droplet.radius * 0.5, trailTop, droplet.radius, droplet.trail, droplet.radius * 0.5);
        context.fill();
        drawDroplet(context, x, droplet.y, droplet.radius);

        droplet.y += droplet.speed;
        if (droplet.y - droplet.trail > height) Object.assign(droplet, createDroplet(true));
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - lastPaint < FRAME_INTERVAL) return;
      lastPaint = now;
      drawMotion();
    };

    // Mobile browsers fire `resize` when the address bar collapses; only a real
    // layout change is worth repainting the whole scene for.
    const onResize = () => {
      if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 140) return;
      buildScene();
      drawMotion();
    };

    buildScene();
    drawMotion();
    if (animate) frame = requestAnimationFrame(loop);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [theme]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
      <canvas ref={backdropRef} className="absolute inset-0 size-full" />
      <canvas ref={motionRef} className="absolute inset-0 size-full" />
    </div>
  );
}

export function IceBackground() {
  const { mode } = useBackgroundMode();
  const { theme } = useTheme();

  return mode === "glass" ? <IceCanvas theme={theme} /> : null;
}
