"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Blog } from "@/types";
import { WorldNetworkMap3D } from "@/components/widgets/world-network-map-3d";

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  tone: "dark" | "crimson" | "gold";
}

function AmbientVfxCanvas({
  pointerX,
  pointerY,
}: {
  pointerX: number;
  pointerY: number;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pointerRef = React.useRef({ x: 0, y: 0 });
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    pointerRef.current = { x: pointerX, y: pointerY };
  }, [pointerX, pointerY]);

  React.useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = Array.from({ length: 34 }, (_, idx) => ({
      x: (Math.random() - 0.5) * 1.6,
      y: (Math.random() - 0.5) * 1.4,
      z: 0.25 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.0007,
      vy: (Math.random() - 0.5) * 0.0005,
      vz: (Math.random() - 0.5) * 0.0008,
      size: 1.2 + Math.random() * 2.1,
      tone: idx % 7 === 0 ? "crimson" : idx % 5 === 0 ? "gold" : "dark",
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const px = pointerRef.current.x * 24;
      const py = pointerRef.current.y * 16;

      const projected: Array<{
        sx: number;
        sy: number;
        alpha: number;
        tone: Particle["tone"];
        radius: number;
      }> = [];

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.x > 0.85 || p.x < -0.85) p.vx *= -1;
        if (p.y > 0.75 || p.y < -0.75) p.vy *= -1;
        if (p.z > 1.15 || p.z < 0.25) p.vz *= -1;

        const scale = 1 / (0.65 + p.z);
        const sx =
          width * 0.5 + p.x * width * 0.58 * scale + px * (1 - p.z * 0.5);
        const sy =
          height * 0.5 + p.y * height * 0.55 * scale + py * (1 - p.z * 0.5);
        const alpha = Math.max(0.08, Math.min(0.45, (1.25 - p.z) * 0.35));

        projected.push({
          sx,
          sy,
          alpha,
          tone: p.tone,
          radius: p.size * scale,
        });
      }

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15000) {
            const lineAlpha = (1 - distSq / 15000) * (isDark ? 0.14 : 0.08);
            ctx.strokeStyle = isDark
              ? `rgba(148, 163, 184, ${lineAlpha})`
              : `rgba(15, 23, 42, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      for (const node of projected) {
        if (node.tone === "crimson") {
          ctx.fillStyle = `rgba(220, 38, 38, ${node.alpha * 1.15})`;
        } else if (node.tone === "gold") {
          ctx.fillStyle = `rgba(217, 119, 6, ${node.alpha * 1.1})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(226, 232, 240, ${node.alpha})`
            : `rgba(30, 41, 59, ${node.alpha * 0.75})`;
        }
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-75"
    />
  );
}

export function MagazineSlider({ magazines }: { magazines: Blog[] }) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = React.useState<number>(0);
  const [isPaused, setIsPaused] = React.useState<boolean>(false);
  const [pointerCoords, setPointerCoords] = React.useState({ x: 0, y: 0 });

  const stageMouseX = useMotionValue(0);
  const stageMouseY = useMotionValue(0);

  const heroRotateY = useSpring(useTransform(stageMouseX, [-1, 1], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });
  const heroRotateX = useSpring(useTransform(stageMouseY, [-1, 1], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });

  const count = magazines?.length || 0;

  React.useEffect(() => {
    if (prefersReducedMotion || isPaused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, count]);

  if (!magazines || count === 0) return null;

  const normalizedCenter = ((activeIndex % count) + count) % count;
  const centerMagazine = magazines[normalizedCenter];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    stageMouseX.set(nx);
    stageMouseY.set(ny);
    setPointerCoords({ x: nx, y: ny });
  };

  const handleStageMouseLeave = () => {
    stageMouseX.set(0);
    stageMouseY.set(0);
    setPointerCoords({ x: 0, y: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const fanOffsets = [-3, -2, -1, 0, 1, 2, 3];

  const getSlotTransform = (offset: number) => {
    const abs = Math.abs(offset);
    if (offset === 0) {
      return {
        x: 0,
        y: 0,
        z: 90,
        scale: 1,
        rotateY: 0,
        opacity: 1,
        zIndex: 40,
      };
    }
    if (abs === 1) {
      return {
        x: offset * 108,
        y: 6,
        z: -20,
        scale: 0.85,
        rotateY: offset * -16,
        opacity: 0.96,
        zIndex: 30,
      };
    }
    if (abs === 2) {
      return {
        x: offset * 94,
        y: 12,
        z: -95,
        scale: 0.72,
        rotateY: offset * -14,
        opacity: 0.9,
        zIndex: 20,
      };
    }
    return {
      x: offset * 82,
      y: 18,
      z: -165,
      scale: 0.6,
      rotateY: offset * -12,
      opacity: 0.82,
      zIndex: 10,
    };
  };

  return (
    <section
      aria-label="Latest Editions"
      className="w-full py-8 sm:py-10 bg-white dark:bg-background border-b border-border/50"
    >
      <div className="container mx-auto px-4 max-w-[1400px]">
        {/* Editorial Section Header */}
        <div className="flex items-end justify-between border-b-2 border-foreground mb-6">
          <h2 className="bg-foreground text-background px-4 py-1.5 text-base md:text-lg font-bold font-serif tracking-tight">
            Latest Editions
          </h2>
          <Link
            href="/magazine"
            className="text-sm font-medium text-primary flex items-center hover:underline pb-2 whitespace-nowrap shrink-0"
          >
            View All <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {/* Showcase Frame */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            handleStageMouseLeave();
          }}
          onMouseMove={handleStageMouseMove}
          onKeyDown={handleKeyDown}
          className="relative bg-white dark:bg-slate-950 border border-neutral-300 dark:border-slate-800 rounded-2xl shadow-[0_14px_38px_-16px_rgba(15,23,42,0.14)] dark:shadow-[0_18px_46px_-18px_rgba(0,0,0,0.75)] px-5 sm:px-8 lg:px-10 py-6 sm:py-8 overflow-hidden"
        >
          {/* 3D VFX Ambient Particle Field */}
          <AmbientVfxCanvas
            pointerX={pointerCoords.x}
            pointerY={pointerCoords.y}
          />

          {/* Soft editorial spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/3 w-[520px] h-[240px] rounded-full bg-radial from-red-500/[0.05] via-amber-500/[0.025] to-transparent blur-3xl"
          />

          {/* Top Editorial Heading + Vertical Divider + Copy */}
          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 mb-6 sm:mb-8">
            <div className="md:min-w-[235px] lg:min-w-[260px]">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight uppercase text-neutral-950 dark:text-white border-b border-neutral-900 dark:border-slate-300 pb-1.5 inline-block md:block">
                ASPIRE GLOBALLINK
              </h3>
            </div>

            <div
              aria-hidden="true"
              className="hidden md:block w-px h-14 bg-neutral-400/70 dark:bg-slate-700 shrink-0"
            />

            <p className="font-serif text-sm sm:text-[15px] leading-relaxed text-neutral-700 dark:text-slate-300 max-w-xl">
              Explore our flagship magazine editions spotlighting global trade
              pioneers, industry leaders, and cross-border business innovation.
            </p>
          </div>

          {/* 2-Column Showcase: Left 3D Magazine Stage + CTA | Right 3D World Network Map */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
            {/* Left: 3D Perspective Fanned Coverflow Stage */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col items-center">
              <div
                className="relative w-full h-[320px] sm:h-[370px] lg:h-[400px] flex items-center justify-center select-none"
                style={{ perspective: "1450px" }}
              >
                {/* Prev Button */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous magazine edition"
                  className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 border border-neutral-300 dark:border-slate-700 text-neutral-900 dark:text-slate-100 flex items-center justify-center shadow-md hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next magazine edition"
                  className="absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-50 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 border border-neutral-300 dark:border-slate-700 text-neutral-900 dark:text-slate-100 flex items-center justify-center shadow-md hover:bg-neutral-950 hover:text-white dark:hover:bg-white dark:hover:text-neutral-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* 3D Fanned Coverflow Cards */}
                <div
                  className="relative w-full h-full flex items-center justify-center"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {fanOffsets.map((offset) => {
                    const magIdx =
                      (((normalizedCenter + offset) % count) + count) % count;
                    const mag = magazines[magIdx];
                    const tf = getSlotTransform(offset);
                    const isCenter = offset === 0;
                    const abs = Math.abs(offset);
                    const visibilityClass =
                      abs === 3
                        ? "hidden md:block"
                        : abs === 2
                        ? "hidden sm:block"
                        : "block";

                    const coverSrc = mag.coverImage || mag.postImage;

                    return (
                      <motion.div
                        key={`slot-${offset}`}
                        initial={false}
                        animate={{
                          x: tf.x,
                          y: tf.y,
                          z: tf.z,
                          scale: tf.scale,
                          rotateY: tf.rotateY,
                          opacity: tf.opacity,
                        }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.15 }
                            : {
                                type: "spring",
                                stiffness: 240,
                                damping: 26,
                                mass: 0.85,
                              }
                        }
                        style={{
                          zIndex: tf.zIndex,
                          transformStyle: "preserve-3d",
                          rotateX:
                            isCenter && !prefersReducedMotion ? heroRotateX : 0,
                        }}
                        className={`absolute ${visibilityClass}`}
                      >
                        <motion.div
                          style={{
                            rotateY:
                              isCenter && !prefersReducedMotion
                                ? heroRotateY
                                : 0,
                            transformStyle: "preserve-3d",
                          }}
                          whileHover={
                            prefersReducedMotion
                              ? undefined
                              : isCenter
                              ? { y: -6, scale: 1.02 }
                              : { y: -4, scale: 1.04 }
                          }
                          transition={{ duration: 0.22 }}
                          className="relative group"
                        >
                          {isCenter ? (
                            <Link
                              href={`/blog/${mag.slug}`}
                              aria-label={`Read ${mag.title}`}
                              className="relative block w-[196px] sm:w-[228px] lg:w-[244px] aspect-[1/1.38] border-2 border-neutral-950 dark:border-slate-600 bg-neutral-900 overflow-hidden shadow-[0_24px_45px_-12px_rgba(0,0,0,0.45)] dark:shadow-[0_26px_55px_-12px_rgba(0,0,0,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            >
                              <MagazineCardFace
                                mag={mag}
                                coverSrc={coverSrc}
                                isCenter={true}
                              />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveIndex(
                                  (normalizedCenter + offset + count) % count
                                )
                              }
                              aria-label={`Focus magazine: ${mag.title}`}
                              className="relative block w-[196px] sm:w-[228px] lg:w-[244px] aspect-[1/1.38] border border-neutral-800/80 dark:border-slate-700 bg-neutral-900 overflow-hidden shadow-[0_14px_28px_-10px_rgba(0,0,0,0.35)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                              <MagazineCardFace
                                mag={mag}
                                coverSrc={coverSrc}
                                isCenter={false}
                              />
                            </button>
                          )}

                          {isCenter && (
                            <div
                              aria-hidden="true"
                              className="absolute -bottom-5 left-4 right-4 h-4 rounded-full bg-neutral-950/25 dark:bg-black/65 blur-md pointer-events-none"
                            />
                          )}
                        </motion.div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Focused Edition Metadata & Primary CTA */}
              <div className="mt-4 flex flex-col items-center text-center gap-3">
                <div className="max-w-md px-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-slate-400">
                    {(centerMagazine.category.toLowerCase() === "gaming"
                      ? "Spices & Exports"
                      : centerMagazine.category) || "Global Commerce"}{" "}
                    · Featured Edition
                  </p>
                  <Link
                    href={`/blog/${centerMagazine.slug}`}
                    className="mt-0.5 block text-sm sm:text-base font-serif font-bold text-neutral-900 dark:text-white hover:text-[#C81E1E] dark:hover:text-red-400 transition-colors line-clamp-1"
                  >
                    {centerMagazine.title}
                  </Link>
                </div>

                <Link
                  href="/magazine"
                  className="inline-flex items-center justify-center bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 px-7 py-2.5 text-sm sm:text-base font-semibold tracking-tight hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all duration-200 shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
                >
                  Read All Magazines
                </Link>
              </div>
            </div>

            {/* Right: 3D World Map Building Network Animation */}
            <div className="lg:col-span-5 xl:col-span-4 flex items-center justify-center">
              <WorldNetworkMap3D />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MagazineCardFace({
  mag,
  coverSrc,
  isCenter,
}: {
  mag: Blog;
  coverSrc?: string;
  isCenter: boolean;
}) {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/50 via-white/15 to-transparent z-20 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-[1px] w-[1.5px] bg-white/25 z-20 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-[2px] bottom-[2px] right-0 w-[4px] bg-gradient-to-l from-neutral-200/80 via-neutral-400/30 to-transparent z-20 pointer-events-none"
      />

      {isCenter && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 -translate-x-[130%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-18deg]"
        />
      )}

      {!isCenter && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-black/15 group-hover:bg-black/0 transition-colors duration-200"
        />
      )}

      {coverSrc ? (
        <Image
          src={coverSrc}
          alt={mag.title}
          fill
          loading="eager"
          sizes="(max-width: 640px) 196px, 244px"
          referrerPolicy="no-referrer"
          priority={isCenter}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-neutral-900 via-slate-800 to-neutral-950 p-4 flex flex-col justify-between text-white">
          <span className="text-[10px] uppercase tracking-[0.18em] text-red-400 font-semibold">
            {mag.category}
          </span>
          <p className="font-serif text-sm font-bold leading-snug line-clamp-4">
            {mag.title}
          </p>
        </div>
      )}
    </>
  );
}
