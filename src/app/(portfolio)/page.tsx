"use client";
import Link from "next/link";
import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { SceneLoader } from "@/components/GameCube/SceneLoader";
import { SECTION_ACCENTS, type CubeSection } from "@/components/GameCube/CubePreview";
import type { DragRotationState } from "@/components/GameCube/GameCubeCube";
import { CubeModal } from "@/components/GameCube/CubeModal";
import {
  type ViewState,
  resolveViewFromInput,
  resolveViewFromDrag,
  canDragInDirection,
  isEditableTarget,
  SECTION_LABELS,
} from "@/lib/navigation";
import type { BootPhase } from "@/lib/boot";
import * as THREE from "three";

const DynamicCanvas = dynamic(
  () => import("@/components/GameCube/PortfolioCanvas"),
  { ssr: false }
);

let hasSessionBooted = false;

const QUICK_SECTIONS: readonly CubeSection[] = [
  "PROJECTS",
  "ABOUT",
  "EXPERIENCE",
  "CONTACT",
];

const DRAG_ACTIVATE_PX = 8;
const DRAG_COMMIT_PX = 36;
const MAX_DRAG_RAD = 0.56;

export default function Home() {
  const [view, setView] = useState<ViewState>("HOME");
  const [targetQuaternion, setTargetQuaternion] = useState(new THREE.Quaternion());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bootPhase, setBootPhase] = useState<BootPhase>(() =>
    hasSessionBooted ? "idle" : "loading"
  );
  const cubeRef = useRef<THREE.Group | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const bootCompleteFired = useRef(false);
  const dragRotationRef = useRef<DragRotationState>({ x: 0, y: 0, active: false });
  const dragStartRef = useRef<{ x: number; y: number; pointerId: number; moved: boolean } | null>(
    null
  );
  const lastDragEndRef = useRef(0);
  const viewRef = useRef<ViewState>(view);
  viewRef.current = view;

  const isBootIdle = bootPhase === "idle";
  const showBootChrome = bootPhase === "falling" || bootPhase === "idle";

  const activeSection = useMemo(() => {
    if (view === "HOME") return null;
    return view as CubeSection;
  }, [view]);

  const viewRotations: Record<ViewState, THREE.Quaternion> = useMemo(
    () => ({
      HOME: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)),
      PROJECTS: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
      ABOUT: new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)),
      EXPERIENCE: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)),
      CONTACT: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)),
    }),
    []
  );

  const handleInput = useCallback(
    (key: string) => {
      if (!isBootIdle || isModalOpen) return;
      setView((prev) => resolveViewFromInput(prev, key));
    },
    [isBootIdle, isModalOpen]
  );

  const openModal = useCallback(() => {
    if (!isBootIdle) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setIsModalOpen(true);
  }, [isBootIdle]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    requestAnimationFrame(() => {
      lastFocusedRef.current?.focus();
    });
  }, []);

  const onReady = useCallback(() => {
    setBootPhase((prev) => (prev === "loading" ? "ready" : prev));
  }, []);

  // Safety net: if the boot phase is stuck on "loading" for too long
  // force the transition so the user is never stuck.
  useEffect(() => {
    if (bootPhase !== "loading") return;
    const safety = setTimeout(() => {
      setBootPhase((prev) => (prev === "loading" ? (hasSessionBooted ? "idle" : "ready") : prev));
    }, 5000);
    return () => clearTimeout(safety);
  }, [bootPhase]);

  const onPowerOn = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setBootPhase("brand");
      return;
    }
    setBootPhase("bootFlash");
    window.setTimeout(() => {
      setBootPhase((prev) => (prev === "bootFlash" ? "brand" : prev));
    }, 550);
  }, []);

  const onBrandComplete = useCallback(() => {
    bootCompleteFired.current = false;
    setBootPhase("falling");
  }, []);

  const onBootComplete = useCallback(() => {
    if (bootCompleteFired.current) return;
    bootCompleteFired.current = true;
    hasSessionBooted = true;
    setBootPhase("idle");
  }, []);

  const handleReboot = useCallback(() => {
    setIsModalOpen(false);
    setView("HOME");
    hasSessionBooted = false;
    bootCompleteFired.current = false;
    setBootPhase("ready");
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === "escape" && isModalOpen) {
        e.preventDefault();
        closeModal();
        return;
      }

      if (isEditableTarget(e.target) && key !== "escape") {
        return;
      }

      if (isModalOpen || !isBootIdle) return;

      if (key === "enter" && view !== "HOME") {
        e.preventDefault();
        openModal();
        return;
      }

      handleInput(key);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeModal, handleInput, isBootIdle, isModalOpen, openModal, view]);

  const resetDrag = useCallback(() => {
    dragStartRef.current = null;
    dragRotationRef.current.active = false;
    dragRotationRef.current.x = 0;
    dragRotationRef.current.y = 0;
  }, []);

  useEffect(() => {
    if (!isBootIdle || isModalOpen) {
      resetDrag();
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start || e.pointerId !== start.pointerId) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const dist = Math.hypot(dx, dy);

      if (!start.moved && dist < DRAG_ACTIVATE_PX) return;
      start.moved = true;

      const currentView = viewRef.current;
      const validDir = canDragInDirection(currentView, dx, dy);
      const resistance = validDir ? 1 : 0.25;
      const isHorizontal = Math.abs(dx) >= Math.abs(dy);

      const rawY = THREE.MathUtils.clamp((dx / 170) * MAX_DRAG_RAD, -MAX_DRAG_RAD, MAX_DRAG_RAD);
      const rawX = THREE.MathUtils.clamp((dy / 170) * MAX_DRAG_RAD, -MAX_DRAG_RAD, MAX_DRAG_RAD);

      dragRotationRef.current.active = true;
      dragRotationRef.current.y = rawY * resistance * (isHorizontal ? 1 : 0.22);
      dragRotationRef.current.x = rawX * resistance * (isHorizontal ? 0.22 : 1);
    };

    const handlePointerEnd = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start || e.pointerId !== start.pointerId) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const moved = start.moved;

      resetDrag();

      if (moved) {
        lastDragEndRef.current = performance.now();
        if (Math.abs(dx) >= DRAG_COMMIT_PX || Math.abs(dy) >= DRAG_COMMIT_PX) {
          setView((prev) => resolveViewFromDrag(prev, dx, dy));
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
    };
  }, [isBootIdle, isModalOpen, resetDrag]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (!isBootIdle || isModalOpen) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea, select, [data-no-drag]")) {
      return;
    }

    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
      moved: false,
    };
  };

  const handleBackdropClick = useCallback(() => {
    if (!isBootIdle || isModalOpen) return;
    if (performance.now() - lastDragEndRef.current < 220) return;
    setView((prev) => (prev === "HOME" ? prev : "HOME"));
  }, [isBootIdle, isModalOpen]);

  const handleSelectQuickSection = useCallback(
    (section: CubeSection) => {
      if (!isBootIdle || isModalOpen) return;
      setView((prev) => (prev === section ? "HOME" : section));
    },
    [isBootIdle, isModalOpen]
  );

  useEffect(() => {
    setTargetQuaternion(viewRotations[view]);
  }, [view, viewRotations]);

  useEffect(() => {
    if (view === "HOME") {
      setIsModalOpen(false);
    }
  }, [view]);

  const liveMessage =
    !isBootIdle
      ? "Boot sequence in progress."
      : view === "HOME"
        ? "Home screen. Drag the cube, click a face label, or use the section bar or keyboard arrows."
        : `${SECTION_LABELS[view]} selected. Press Enter to open, or click outside, press Escape, or choose another section.`;

  return (
    <main
      className="portfolio-shell relative w-full min-h-dvh h-dvh bg-[#05050d] overflow-hidden touch-none overscroll-none select-none"
      onPointerDown={onPointerDown}
    >
      <SceneLoader
        bootPhase={bootPhase}
        onReady={onReady}
        onPowerOn={onPowerOn}
        onBrandComplete={onBrandComplete}
        onFastBootComplete={onBootComplete}
      />

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {liveMessage}
      </p>

      {/* Hero zone (GameCube System Menu Header) */}
      <div
        className={`portfolio-hero-zone absolute top-0 left-0 right-0 z-10 px-4 sm:px-6 transition-all duration-1000 pointer-events-none select-none
          ${
            showBootChrome && view === "HOME"
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-16 pointer-events-none"
          }`}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-1.5 sm:gap-2 text-center">
          <p className="portfolio-eyebrow cube-ui-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-purple-300/65">
            System Menu // BIOS Ready
          </p>

          <div className="max-w-4xl space-y-1">
            <h1 className="portfolio-hero-title cube-ui font-black italic tracking-tighter text-white">
              HI, I&apos;M A{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-violet-400 to-cyan-300">
                FULL-STACK SOFTWARE DEVELOPER
              </span>
            </h1>
            <p className="portfolio-hero-subtitle mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-medium tracking-wide text-slate-400">
              <span>Building AI-Powered Applications</span>
              <span>C# / .NET</span>
              <span>TypeScript / Next.js</span>
              <span>Python</span>
            </p>
          </div>

          <p className="cube-ui-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 sm:text-xs">
            <span className="mr-1.5 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-emerald-400/80" />
            Player 01
            <span className="ml-1.5 font-semibold tracking-[0.18em] text-slate-300">
              ENRIQUE_VAZQUEZ
            </span>
          </p>
        </div>
      </div>

      <DynamicCanvas
        targetQuaternion={targetQuaternion}
        interactionEnabled={isBootIdle && !isModalOpen}
        cubeRef={cubeRef}
        activeSection={activeSection}
        onOpen={openModal}
        onSelectSection={(s) => {
          if (!isBootIdle || isModalOpen) return;
          setView(s);
        }}
        onBackdropClick={handleBackdropClick}
        view={view}
        isModalOpen={isModalOpen}
        bootPhase={bootPhase}
        onBootComplete={onBootComplete}
        dragRotationRef={dragRotationRef}
      />

      <CubeModal
        isOpen={isModalOpen}
        section={activeSection}
        onClose={closeModal}
      />

      {/* HUD zone (GameCube Console Bottom Bar) */}
      <div
        className={`portfolio-hud-zone absolute bottom-0 left-0 right-0 z-10 pointer-events-none px-3 sm:px-6 lg:px-10 transition-opacity duration-1000
          ${showBootChrome ? "opacity-100" : "opacity-0"}`}
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-end gap-2.5 lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
          {/* Left: System telemetry + Reboot button */}
          <div className="hidden lg:flex items-center gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={handleReboot}
              disabled={!isBootIdle}
              title="Reboot GameCube System Intro"
              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-purple-500/30 bg-purple-950/30 hover:bg-purple-500/20 hover:border-cyan-400/50 backdrop-blur-sm transition-all cursor-pointer"
            >
              <span className="h-2 w-2 rounded-full bg-purple-400 group-hover:bg-cyan-300 shadow-[0_0_8px_#a855f7] transition-colors" />
              <span className="cube-ui-mono text-[10px] uppercase tracking-[0.2em] text-purple-200 group-hover:text-white">
                ⏻ Reboot
              </span>
            </button>
            <span className="portfolio-hud-meta cube-ui-mono uppercase tracking-widest" aria-hidden="true">
              BIOS VER 2026.04
            </span>
          </div>

          {/* Center: Compact 4-Section Bar & Contextual Hint */}
          <div className="flex flex-col items-center gap-2 pointer-events-auto lg:col-start-2">
            {view === "HOME" ? (
              <p className="cube-ui-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-purple-200/70">
                Drag cube or tap a face
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setView("HOME")}
                tabIndex={isBootIdle ? 0 : -1}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/15 bg-purple-950/50 hover:bg-purple-900/60 hover:border-purple-300/40 backdrop-blur-md cube-ui-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-slate-200 transition-colors cursor-pointer"
              >
                <span aria-hidden="true">←</span>
                <span>Back to cube</span>
                <span className="hidden sm:inline text-purple-300/60">· Esc</span>
              </button>
            )}

            <nav
              aria-label="Portfolio sections"
              className="inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 sm:gap-1 rounded-full border border-purple-500/30 bg-[#090716]/75 p-1 backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
            >
              {QUICK_SECTIONS.map((section) => {
                const isSelected = view === section;
                const accent = SECTION_ACCENTS[section];
                return (
                  <button
                    key={section}
                    type="button"
                    onClick={() => handleSelectQuickSection(section)}
                    disabled={!isBootIdle}
                    tabIndex={isBootIdle ? 0 : -1}
                    aria-current={isSelected ? "page" : undefined}
                    style={
                      isSelected
                        ? {
                            borderColor: `rgba(${accent.rgb}, 0.65)`,
                            backgroundColor: `rgba(${accent.rgb}, 0.16)`,
                            color: "#ffffff",
                            boxShadow: `0 0 16px rgba(${accent.rgb}, 0.25)`,
                          }
                        : undefined
                    }
                    className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-transparent px-2 py-1.5 sm:px-3.5 sm:py-1.5 cube-ui-mono text-[10px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.15em] text-slate-300 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full transition-opacity"
                      style={{
                        backgroundColor: accent.hex,
                        opacity: isSelected ? 1 : 0.45,
                        boxShadow: isSelected ? `0 0 8px ${accent.hex}` : "none",
                      }}
                      aria-hidden="true"
                    />
                    {SECTION_LABELS[section]}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Slot A (Services) */}
          <div className="flex justify-center lg:justify-end items-end pointer-events-auto">
            <div className="portfolio-hud-meta text-center lg:text-right">
              <Link
                href="/services"
                className="group inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-cyan-500/14 hover:bg-cyan-500/28 border border-cyan-400/50 hover:border-cyan-300 rounded-lg backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 shadow-[0_0_18px_rgba(34,211,238,0.25)] hover:shadow-[0_0_28px_rgba(34,211,238,0.45)]"
                tabIndex={isBootIdle ? 0 : -1}
              >
                <div className="w-2 h-2 bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                <span className="cube-ui-mono text-[10px] sm:text-xs text-white group-hover:text-cyan-100 uppercase tracking-[0.16em]">
                  Services · Chatbots
                </span>
              </Link>
              <div className="hidden lg:block cube-ui-mono text-[9px] text-purple-300/50 uppercase tracking-[0.22em] mt-1.5">
                SLOT A // SERVICES
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative GameCube BIOS corners */}
      <div
        className={`hidden md:block absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-purple-500/25 rounded-tl-md m-5 pointer-events-none transition-opacity duration-1000 ${
          showBootChrome ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`hidden md:block absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-purple-500/25 rounded-tr-md m-5 pointer-events-none transition-opacity duration-1000 ${
          showBootChrome ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`hidden md:block absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-purple-500/25 rounded-bl-md m-5 pointer-events-none transition-opacity duration-1000 ${
          showBootChrome ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`hidden md:block absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-purple-500/25 rounded-br-md m-5 pointer-events-none transition-opacity duration-1000 ${
          showBootChrome ? "opacity-100" : "opacity-0"
        }`}
      />
    </main>
  );
}
