"use client";

import React from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  WORLD_MAP_PATHS,
  WORLD_NETWORK_HUBS,
  type WorldHub,
} from "@/components/widgets/world-network-map-data";

interface NetworkEdge {
  from: string;
  to: string;
  startAt: number; // normalized cycle 0..1
  duration: number;
  arcLift: number;
  tone: "crimson" | "gold";
}

const NETWORK_EDGES: NetworkEdge[] = [
  // Wave 1: Core trade bridges build outward from origin hubs
  { from: "mum", to: "dxb", startAt: 0.08, duration: 0.14, arcLift: 34, tone: "crimson" },
  { from: "mum", to: "sin", startAt: 0.11, duration: 0.14, arcLift: 36, tone: "gold" },
  { from: "dxb", to: "cai", startAt: 0.14, duration: 0.13, arcLift: 28, tone: "crimson" },
  { from: "lon", to: "fra", startAt: 0.15, duration: 0.11, arcLift: 22, tone: "gold" },
  { from: "lon", to: "mad", startAt: 0.17, duration: 0.12, arcLift: 24, tone: "crimson" },
  { from: "ny", to: "tor", startAt: 0.16, duration: 0.11, arcLift: 20, tone: "gold" },

  // Wave 2: Transcontinental corridors link up
  { from: "ny", to: "lon", startAt: 0.27, duration: 0.17, arcLift: 58, tone: "crimson" },
  { from: "lon", to: "dxb", startAt: 0.31, duration: 0.16, arcLift: 46, tone: "gold" },
  { from: "fra", to: "dxb", startAt: 0.34, duration: 0.15, arcLift: 40, tone: "crimson" },
  { from: "sin", to: "tok", startAt: 0.36, duration: 0.15, arcLift: 44, tone: "crimson" },
  { from: "sin", to: "syd", startAt: 0.39, duration: 0.16, arcLift: 42, tone: "gold" },

  // Wave 3: Southern & cross-hemisphere global mesh
  { from: "ny", to: "sp", startAt: 0.46, duration: 0.17, arcLift: 48, tone: "gold" },
  { from: "dxb", to: "jnb", startAt: 0.49, duration: 0.17, arcLift: 44, tone: "crimson" },
  { from: "mad", to: "sp", startAt: 0.52, duration: 0.18, arcLift: 52, tone: "crimson" },
  { from: "mum", to: "tok", startAt: 0.54, duration: 0.18, arcLift: 60, tone: "gold" },
  { from: "cai", to: "jnb", startAt: 0.57, duration: 0.16, arcLift: 36, tone: "gold" },
];

function quadPoint(
  t: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  ];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function WorldNetworkMap3D() {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Base 3D perspective tilt (~17deg X) + reactive mouse orbit
  const smoothRotateY = useSpring(useTransform(mouseX, [-1, 1], [-12, 12]), {
    stiffness: 150,
    damping: 22,
  });
  const smoothRotateX = useSpring(useTransform(mouseY, [-1, 1], [24, 10]), {
    stiffness: 150,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hubById = new Map<string, WorldHub>();
    for (const h of WORLD_NETWORK_HUBS) {
      hubById.set(h.id, h);
    }

    let rafId = 0;
    const startTime = performance.now();
    const CYCLE_MS = 11500;

    const drawFrame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = 420 * dpr;
      const targetH = 420 * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, 420, 420);

      const isDark = document.documentElement.classList.contains("dark");
      const elapsed = now - startTime;
      const cycle = prefersReducedMotion ? 0.8 : (elapsed % CYCLE_MS) / CYCLE_MS;

      // Global fade-out right before cycle restarts so loop feels continuous
      const globalFade =
        prefersReducedMotion
          ? 1
          : cycle > 0.92
          ? Math.max(0, 1 - (cycle - 0.92) / 0.08)
          : cycle < 0.05
          ? cycle / 0.05
          : 1;

      // Track activation timing of each hub (wave 0 ignites immediately, others when first incoming link lands)
      const hubActivation = new Map<string, number>();
      for (const h of WORLD_NETWORK_HUBS) {
        hubActivation.set(h.id, h.wave === 0 ? 0.02 : 0.99);
      }
      for (const edge of NETWORK_EDGES) {
        const landTime = edge.startAt + edge.duration;
        const prev = hubActivation.get(edge.to) ?? 0.99;
        if (landTime < prev) {
          hubActivation.set(edge.to, landTime);
        }
      }

      // 1. Draw 3D parabolic network arcs (progressive build + glowing traveling packets)
      for (let i = 0; i < NETWORK_EDGES.length; i++) {
        const edge = NETWORK_EDGES[i];
        const a = hubById.get(edge.from);
        const b = hubById.get(edge.to);
        if (!a || !b) continue;

        const rawBuild = prefersReducedMotion
          ? 1
          : (cycle - edge.startAt) / edge.duration;
        if (rawBuild <= 0) continue;

        const build = easeOutCubic(Math.min(1, rawBuild));
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2 - edge.arcLift;

        // Ground shadow projection directly on the map plane (gives true 3D height cue)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        const shadowEnd = quadPoint(build, a.x, a.y, cx, (a.y + b.y) / 2, b.x, b.y);
        ctx.quadraticCurveTo(
          a.x + (cx - a.x) * build,
          a.y + ((a.y + b.y) / 2 - a.y) * build,
          shadowEnd[0],
          shadowEnd[1]
        );
        ctx.strokeStyle = isDark
          ? `rgba(15, 23, 42, ${0.35 * globalFade})`
          : `rgba(15, 23, 42, ${0.14 * globalFade})`;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([2, 3]);
        ctx.stroke();
        ctx.restore();

        // Elevated 3D arc path segmented up to `build`
        const steps = 28;
        const maxStep = Math.max(2, Math.floor(steps * build));
        ctx.beginPath();
        for (let s = 0; s <= maxStep; s++) {
          const t = (s / maxStep) * build;
          const [px, py] = quadPoint(t, a.x, a.y, cx, cy, b.x, b.y);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        if (edge.tone === "crimson") {
          grad.addColorStop(0, `rgba(220, 38, 38, ${0.32 * globalFade})`);
          grad.addColorStop(0.5, `rgba(239, 68, 68, ${0.9 * globalFade})`);
          grad.addColorStop(1, `rgba(245, 158, 11, ${0.82 * globalFade})`);
        } else {
          grad.addColorStop(0, `rgba(217, 119, 6, ${0.32 * globalFade})`);
          grad.addColorStop(0.5, `rgba(245, 158, 11, ${0.88 * globalFade})`);
          grad.addColorStop(1, `rgba(239, 68, 68, ${0.85 * globalFade})`);
        }
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.65;
        ctx.lineCap = "round";
        ctx.stroke();

        // Construction tip spark while building
        if (!prefersReducedMotion && build < 1) {
          const [tx, ty] = quadPoint(build, a.x, a.y, cx, cy, b.x, b.y);
          ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * globalFade})`;
          ctx.beginPath();
          ctx.arc(tx, ty, 2.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle =
            edge.tone === "crimson"
              ? `rgba(239, 68, 68, ${0.55 * globalFade})`
              : `rgba(245, 158, 11, ${0.55 * globalFade})`;
          ctx.beginPath();
          ctx.arc(tx, ty, 6.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Active traveling data/trade packet once link is established
        if (!prefersReducedMotion && build >= 1) {
          const packetT = ((elapsed * 0.00055 + i * 0.19) % 1);
          const [px, py] = quadPoint(packetT, a.x, a.y, cx, cy, b.x, b.y);
          ctx.fillStyle =
            edge.tone === "crimson"
              ? `rgba(239, 68, 68, ${0.95 * globalFade})`
              : `rgba(245, 158, 11, ${0.95 * globalFade})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * globalFade})`;
          ctx.beginPath();
          ctx.arc(px, py, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Draw rising 3D hub spires + pulsing rings on the world map
      for (let i = 0; i < WORLD_NETWORK_HUBS.length; i++) {
        const hub = WORLD_NETWORK_HUBS[i];
        const actAt = hubActivation.get(hub.id) ?? 0;
        const activeAge = prefersReducedMotion ? 0.3 : cycle - actAt;
        if (activeAge < 0) continue;

        const appear = prefersReducedMotion ? 1 : easeOutCubic(Math.min(1, activeAge / 0.08));
        const spireHeight = (hub.wave === 0 ? 18 : 13) * appear;
        const alpha = appear * globalFade;

        // Expanding ripple ring on activation & gentle heartbeat
        if (!prefersReducedMotion) {
          const ripplePhase = (activeAge * 3.5 + i * 0.25) % 1;
          const ringR = 3 + ripplePhase * 13;
          ctx.strokeStyle = `rgba(220, 38, 38, ${(1 - ripplePhase) * 0.55 * alpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(hub.x, hub.y, ringR, ringR * 0.65, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Vertical 3D beacon spire rising above the continent plane
        const spireGrad = ctx.createLinearGradient(
          hub.x,
          hub.y,
          hub.x,
          hub.y - spireHeight
        );
        spireGrad.addColorStop(0, `rgba(220, 38, 38, ${0.9 * alpha})`);
        spireGrad.addColorStop(1, `rgba(245, 158, 11, ${0.15 * alpha})`);
        ctx.strokeStyle = spireGrad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.lineTo(hub.x, hub.y - spireHeight);
        ctx.stroke();

        // Ground anchor dot
        ctx.fillStyle = `rgba(220, 38, 38, ${alpha})`;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Elevated glowing 3D node crown
        ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * alpha})`;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y - spireHeight, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(220, 38, 38, ${0.9 * alpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y - spireHeight, 3.4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col items-center justify-center w-full select-none"
      style={{ perspective: "1200px" }}
    >
      <motion.div
        style={{
          rotateX: prefersReducedMotion ? 14 : smoothRotateX,
          rotateY: prefersReducedMotion ? 0 : smoothRotateY,
          transformStyle: "preserve-3d",
        }}
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative w-full max-w-[390px] sm:max-w-[430px] aspect-square flex items-center justify-center"
      >
        {/* Soft 3D volumetric floor shadow */}
        <div
          aria-hidden="true"
          className="absolute inset-8 rounded-full bg-radial from-neutral-400/35 via-neutral-200/15 to-transparent dark:from-slate-700/40 dark:via-slate-800/10 blur-2xl pointer-events-none"
          style={{ transform: "translateZ(-42px)" }}
        />

        {/* Layer 1: Extruded 3D thickness slab underneath continents */}
        <svg
          viewBox="0 0 420 420"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-70"
          style={{ transform: "translate3d(4px, 8px, -12px)" }}
        >
          {WORLD_MAP_PATHS.map((d, idx) => (
            <path
              key={`extrude-${idx}`}
              d={d}
              className="fill-neutral-400 dark:fill-slate-800"
            />
          ))}
        </svg>

        {/* Layer 2: Crisp Natural Earth World Continents */}
        <svg
          viewBox="0 0 420 420"
          role="img"
          aria-label="3D world map showing Aspire GlobalLink international business network"
          className="relative w-full h-full drop-shadow-[0_16px_22px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_18px_28px_rgba(0,0,0,0.7)]"
          style={{ transform: "translateZ(4px)" }}
        >
          <defs>
            <linearGradient id="worldLandLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#09090b" />
              <stop offset="100%" stopColor="#27272a" />
            </linearGradient>
            <linearGradient id="worldLandDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="55%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          {/* Subtle orbital latitude & longitude coordinate grid */}
          <g
            className="stroke-neutral-300/65 dark:stroke-slate-700/55"
            fill="none"
            strokeWidth="0.7"
            strokeDasharray="3 5"
          >
            <ellipse cx="210" cy="210" rx="198" ry="136" />
            <ellipse cx="210" cy="210" rx="142" ry="96" />
            <line x1="12" y1="210" x2="408" y2="210" />
            <line x1="210" y1="74" x2="210" y2="346" />
          </g>

          <g className="dark:hidden">
            {WORLD_MAP_PATHS.map((d, idx) => (
              <path
                key={`world-light-${idx}`}
                d={d}
                fill="url(#worldLandLight)"
                stroke="#ffffff"
                strokeOpacity="0.38"
                strokeWidth="0.55"
                strokeLinejoin="round"
              />
            ))}
          </g>

          <g className="hidden dark:block">
            {WORLD_MAP_PATHS.map((d, idx) => (
              <path
                key={`world-dark-${idx}`}
                d={d}
                fill="url(#worldLandDark)"
                stroke="#0f172a"
                strokeOpacity="0.45"
                strokeWidth="0.55"
                strokeLinejoin="round"
              />
            ))}
          </g>
        </svg>

        {/* Layer 3: Elevated 3D Building Network Canvas Overlay */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ transform: "translateZ(26px)" }}
        />
      </motion.div>

      <p className="mt-1 text-[11px] font-medium tracking-[0.14em] uppercase text-neutral-500 dark:text-slate-400 text-center">
        Global Business &amp; Trade Network
      </p>
    </div>
  );
}
