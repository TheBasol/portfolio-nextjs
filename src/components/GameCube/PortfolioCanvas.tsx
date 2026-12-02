"use client";

import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { GameCubeCube, type DragRotationState } from "@/components/GameCube/GameCubeCube";
import { BackgroundCubes } from "@/components/GameCube/BackgroundCubes";
import { StarField } from "@/components/GameCube/StarField";
import { SECTION_ACCENTS, type CubeSection } from "@/components/GameCube/CubePreview";
import { type ViewState } from "@/lib/navigation";
import type { BootPhase } from "@/lib/boot";
import * as THREE from "three";

const MOBILE_CANVAS_RESIZE = {
  scroll: false,
  debounce: { scroll: 0, resize: 150 },
};

function getSceneTransform(
  width: number,
  height: number,
  view: ViewState
): { scale: number; y: number } {
  const aspect = width / height;
  const isPortrait = aspect < 1;

  let scale: number;
  if (isPortrait) {
    scale = THREE.MathUtils.clamp(0.52 + height / 2200, 0.56, 0.68);
  } else if (height <= 720) {
    scale = THREE.MathUtils.clamp(0.68 + height / 3200, 0.72, 0.82);
  } else if (height <= 900) {
    scale = THREE.MathUtils.clamp(0.78 + height / 4200, 0.82, 0.9);
  } else {
    scale = THREE.MathUtils.clamp(0.88 + height / 6000, 0.9, 1);
  }

  const isHome = view === "HOME";

  // A selected face is the reading state: give it more room after the hero exits.
  if (!isHome) {
    scale = THREE.MathUtils.clamp(scale * 1.22, 0.88, 1.08);
  }

  let y = isHome ? -0.26 : -0.02;

  if (height <= 720) {
    y += isHome ? 0.06 : -0.04;
  }
  if (isPortrait) {
    y += 0.04;
  }

  return { scale, y };
}

function SmoothedScene({
  scale,
  y,
  children,
}: {
  scale: number;
  y: number;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const current = useRef({ scale, y });

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;
    const k = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    current.current.scale += (scale - current.current.scale) * k;
    current.current.y += (y - current.current.y) * k;
    group.scale.setScalar(current.current.scale);
    group.position.y = current.current.y;
  });

  return (
    <group ref={ref} scale={scale} position={[0, y, 0]}>
      {children}
    </group>
  );
}

function ResponsiveScene({
  targetQuaternion,
  interactionEnabled,
  cubeRef,
  activeSection,
  onOpen,
  onSelectSection,
  view,
  bootPhase,
  onBootComplete,
  dragRotationRef,
}: {
  targetQuaternion: THREE.Quaternion;
  interactionEnabled: boolean;
  cubeRef: React.RefObject<THREE.Group | null>;
  activeSection: CubeSection | null;
  onOpen: () => void;
  onSelectSection?: (section: CubeSection) => void;
  view: ViewState;
  bootPhase: BootPhase;
  onBootComplete: () => void;
  dragRotationRef?: React.RefObject<DragRotationState>;
}) {
  const { size } = useThree();
  const { scale, y } = useMemo(
    () => getSceneTransform(size.width, size.height, view),
    [size.width, size.height, view]
  );

  return (
    <SmoothedScene scale={scale} y={y}>
      <GameCubeCube
        ref={cubeRef}
        targetQuaternion={targetQuaternion}
        interactionEnabled={interactionEnabled}
        activeSection={activeSection}
        onOpen={onOpen}
        onSelectSection={onSelectSection}
        bootPhase={bootPhase}
        onBootComplete={onBootComplete}
        dragRotationRef={dragRotationRef}
      />
      <BackgroundCubes activeSection={activeSection} />
    </SmoothedScene>
  );
}

interface PortfolioCanvasProps {
  targetQuaternion: THREE.Quaternion;
  interactionEnabled: boolean;
  cubeRef: React.RefObject<THREE.Group | null>;
  activeSection: CubeSection | null;
  onOpen: () => void;
  onSelectSection?: (section: CubeSection) => void;
  onBackdropClick?: () => void;
  view: ViewState;
  isModalOpen: boolean;
  bootPhase: BootPhase;
  onBootComplete: () => void;
  dragRotationRef?: React.RefObject<DragRotationState>;
}

export default function PortfolioCanvas({
  targetQuaternion,
  interactionEnabled,
  cubeRef,
  activeSection,
  onOpen,
  onSelectSection,
  onBackdropClick,
  view,
  isModalOpen,
  bootPhase,
  onBootComplete,
  dragRotationRef,
}: PortfolioCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);

  useEffect(() => {
    const updateVisibility = () => setIsPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Choose before mounting WebGL, then keep the profile stable across resizes
    // and rotation so mobile browser chrome cannot rebuild the effects pipeline.
    setIsMobile(window.matchMedia("(pointer: coarse), (max-width: 767px)").matches);

    // Safari displaces Drei's Html transform layers at odd or fractional sizes.
    // Keep WebGL and its HTML projection on the same even CSS-pixel viewport.
    // https://github.com/pmndrs/drei/issues/720
    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return;
      const next = {
        width: Math.max(2, Math.floor(width / 2) * 2),
        height: Math.max(2, Math.floor(height / 2) * 2),
      };
      setCanvasSize((previous) =>
        previous?.width === next.width && previous.height === next.height ? previous : next
      );
    };

    const { width, height } = container.getBoundingClientRect();
    updateSize(width, height);
    const observer = new ResizeObserver(([entry]) => {
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const glowRgb = activeSection ? SECTION_ACCENTS[activeSection].rgb : "139, 92, 246";

  // Mobile renders straight to the canvas, avoiding HDR buffers and MSAA resolves.
  // Keep desktop effects stable so interactions do not rebuild their passes.
  const postprocessing = useMemo(
    () => isMobile ? null : (
      <EffectComposer multisampling={4}>
        <Bloom
          luminanceThreshold={0.78}
          luminanceSmoothing={0.4}
          mipmapBlur
          intensity={0.55}
        />
      </EffectComposer>
    ),
    [isMobile]
  );

  return (
    <div
      ref={containerRef}
      className={`portfolio-canvas-backdrop absolute inset-0 z-0 ${
        isModalOpen ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{ "--scene-glow-rgb": glowRgb } as React.CSSProperties}
      role="img"
      aria-label="Interactive 3D portfolio navigation cube"
    >
      {canvasSize && (
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50, near: 0.1, far: 40 }}
          dpr={isMobile ? 1 : [1, 1.5]}
          flat={isMobile}
          frameloop={isPageVisible && !isModalOpen ? "always" : "never"}
          resize={isMobile ? MOBILE_CANVAS_RESIZE : undefined}
          gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}
          style={{ ...canvasSize, pointerEvents: isModalOpen ? "none" : "auto" }}
          onPointerMissed={() => {
            if (interactionEnabled) {
              onBackdropClick?.();
            }
          }}
          onCreated={({ gl }) => {
            // Keep clears opaque for both direct rendering and desktop bloom.
            gl.setClearColor("#05050a", 1);
          }}
        >
          <color attach="background" args={["#05050a"]} />
          <ambientLight intensity={0.6} />
          <pointLight position={[10, 10, 10]} intensity={5} color="#a855f7" />
          <spotLight
            position={[-10, 10, 10]}
            angle={0.3}
            penumbra={1}
            intensity={3}
            color="#5d3fd3"
          />

          <Suspense
            fallback={
              <mesh>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color="#5d3fd3" wireframe />
              </mesh>
            }
          >
            <ResponsiveScene
              targetQuaternion={targetQuaternion}
              interactionEnabled={interactionEnabled}
              cubeRef={cubeRef}
              activeSection={activeSection}
              onOpen={onOpen}
              onSelectSection={onSelectSection}
              view={view}
              bootPhase={bootPhase}
              onBootComplete={onBootComplete}
              dragRotationRef={dragRotationRef}
            />

            <StarField activeSection={activeSection} />

            {!isMobile && (
              <ContactShadows
                position={[0, -2.4, 0]}
                opacity={0.45}
                scale={14}
                blur={3.2}
                far={4.2}
                color="#000000"
                resolution={256}
              />
            )}

            <Environment preset="city" />

            {postprocessing}
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
