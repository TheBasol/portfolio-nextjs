"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SECTION_ACCENTS, type CubeSection } from "./CubePreview";

const MAX_STARS = 280;
const BASE_COLOR = "#bda6ff";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uParallax;
  attribute vec4 aStar;
  varying float vBrightness;
  varying float vGlint;
  varying float vTint;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(0.0, 0.0, position.z, 1.0);
    float depth = 1.0 - smoothstep(7.0, 19.0, -viewPosition.z);
    vec2 drift = vec2(
      sin(uTime * 0.055 + aStar.y),
      cos(uTime * 0.04 + aStar.y * 1.3)
    ) * 0.006;

    // Project normalized positions across the viewport at each star's depth.
    // This keeps the field evenly spread on portrait and ultrawide screens.
    vec2 spread = position.xy + drift + uParallax * mix(0.008, 0.025, depth);
    viewPosition.xy += spread * -viewPosition.z / vec2(
      projectionMatrix[0][0], projectionMatrix[1][1]
    );
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = aStar.x * mix(0.75, 1.0, depth) * uPixelRatio;

    float twinkle = 0.76
      + 0.16 * sin(uTime * (0.45 + fract(aStar.y) * 0.5) + aStar.y)
      + 0.08 * sin(uTime * 1.1 + aStar.y * 2.7);
    vBrightness = aStar.z * twinkle;
    vGlint = aStar.w;
    vTint = fract(aStar.y * 0.37);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vBrightness;
  varying float vGlint;
  varying float vTint;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float radius = length(uv);
    float core = exp(-radius * radius * 115.0);
    float halo = exp(-radius * radius * 20.0) * 0.2;
    float rays = (
      exp(-abs(uv.x) * 100.0 - abs(uv.y) * 12.0)
      + exp(-abs(uv.y) * 100.0 - abs(uv.x) * 12.0)
    ) * vGlint * 0.18;
    float edge = 1.0 - smoothstep(0.35, 0.5, radius);
    float alpha = (core + halo + rays) * edge * vBrightness;
    vec3 starlight = mix(vec3(0.78, 0.86, 1.0), vec3(1.0, 0.93, 0.84), vTint);
    vec3 color = mix(starlight, uColor, 0.28 + radius * 0.6);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export function StarField({ activeSection }: { activeSection: CubeSection | null }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const reducedMotion = useRef(false);
  const time = useRef(0);
  const { width, height } = useThree((state) => state.size);
  const count = Math.round(THREE.MathUtils.clamp((width * height) / 4200, 90, MAX_STARS));
  const drawRange = useMemo(() => ({ start: 0, count }), [count]);
  const targetColor = useMemo(
    () => new THREE.Color(activeSection ? SECTION_ACCENTS[activeSection].hex : BASE_COLOR),
    [activeSection]
  );

  const { positions, stars } = useMemo(() => {
    // A local seed keeps the constellation stable through renders and resizing.
    let seed = 4281;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const positions = new Float32Array(MAX_STARS * 3);
    const stars = new Float32Array(MAX_STARS * 4);

    for (let i = 0; i < MAX_STARS; i++) {
      const x = (random() - 0.5) * 2.12;
      const y = (random() - 0.5) * 2.12;
      const depth = random();
      const prominent = random() > 0.93;
      // Leave a quieter area around the navigation cube.
      const centerFade = THREE.MathUtils.smoothstep(Math.hypot(x, y), 0.2, 0.75);
      positions.set([x, y, -2 - depth * 12], i * 3);
      stars.set([
        prominent ? 12 + random() * 5 : 4 + random() * 5,
        random() * Math.PI * 2,
        (0.35 + random() * 0.6) * (0.4 + centerFade * 0.6),
        prominent ? 1 : 0,
      ], i * 4);
    }

    return { positions, stars };
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uParallax: { value: new THREE.Vector2() },
    uColor: { value: new THREE.Color(BASE_COLOR) },
  }), []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reducedMotion.current = preference.matches; };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    const step = Math.min(delta, 0.05);
    const smoothing = 1 - Math.exp(-2.5 * step);
    if (!reducedMotion.current) time.current += step;
    uniforms.uTime.value = time.current;
    uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    uniforms.uColor.value.lerp(targetColor, smoothing);
    uniforms.uParallax.value.x = THREE.MathUtils.lerp(
      uniforms.uParallax.value.x, reducedMotion.current ? 0 : state.pointer.x, smoothing
    );
    uniforms.uParallax.value.y = THREE.MathUtils.lerp(
      uniforms.uParallax.value.y, reducedMotion.current ? 0 : state.pointer.y, smoothing
    );
  });

  return (
    <points frustumCulled={false} renderOrder={-1} raycast={() => null}>
      <bufferGeometry drawRange={drawRange}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aStar" args={[stars, 4]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
