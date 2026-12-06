"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ModelSlotKey } from "@/content/siteContent";
import { ModelSlot } from "./ModelSlot";
import { ProceduralProductMesh } from "./ProceduralParts";

function TurntablePart({
  slotKey,
  exploded,
  sectionCut,
  autoRotate,
  reducedMotion,
}: {
  slotKey: ModelSlotKey;
  exploded: boolean;
  sectionCut: boolean;
  autoRotate: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [explodedAmount, setExplodedAmount] = useState(exploded ? 1 : 0);

  // Smoothly animate exploded assembly distance (instant when reducedMotion is enabled)
  useEffect(() => {
    const target = exploded ? 1 : 0;
    if (reducedMotion) {
      setExplodedAmount(target);
      return;
    }

    let rafId = 0;
    const startVal = explodedAmount;
    const startTime = performance.now();
    const duration = 340;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setExplodedAmount(startVal + (target - startVal) * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exploded, reducedMotion]);

  useFrame((_, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.22;
    }
  });

  return (
    <group ref={groupRef}>
      <ModelSlot
        slotKey={slotKey}
        fallback={
          <ProceduralProductMesh
            slotKey={slotKey}
            exploded={explodedAmount}
            sectionCut={sectionCut}
          />
        }
      />
    </group>
  );
}

/**
 * Precision Metrology / CMM Inspection Turntable Plinth
 */
function InspectionTurntable({ sectionCut }: { sectionCut: boolean }) {
  const ticks = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      return { angle, isMajor };
    });
  }, []);

  return (
    <group position={[0, -0.98, 0]}>
      {/* Dark Granite / Gunmetal Inspection Base */}
      <mesh receiveShadow>
        <cylinderGeometry args={[1.42, 1.50, 0.11, 64]} />
        <meshStandardMaterial color="#12161c" roughness={0.62} metalness={0.62} />
      </mesh>
      {/* Brushed Steel Upper Bevel Ring */}
      <mesh position={[0, 0.056, 0]} receiveShadow>
        <cylinderGeometry args={[1.34, 1.38, 0.018, 64]} />
        <meshStandardMaterial color="#252c36" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Molten Accent Datum Ring */}
      <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.28, 1.305, 64]} />
        <meshBasicMaterial color="#e85d1a" transparent opacity={0.55} />
      </mesh>
      {/* 24 Radial Metrology Degree Ticks */}
      {ticks.map((t, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(t.angle) * 1.21, 0.067, Math.sin(t.angle) * 1.21]}
          rotation={[0, -t.angle, 0]}
        >
          <boxGeometry args={[t.isMajor ? 0.09 : 0.045, 0.004, t.isMajor ? 0.014 : 0.008]} />
          <meshBasicMaterial color={t.isMajor ? "#e85d1a" : "#6c7684"} />
        </mesh>
      ))}

      {/* Section-Cut Reference Plane Indicator */}
      {sectionCut && (
        <mesh position={[0, 0.98, 0.02]}>
          <ringGeometry args={[1.18, 1.20, 48]} />
          <meshBasicMaterial color="#e85d1a" transparent opacity={0.32} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function ProductStageScene({
  slotKey,
  exploded,
  sectionCut,
  isInView,
  reducedMotion,
}: {
  slotKey: ModelSlotKey;
  exploded: boolean;
  sectionCut: boolean;
  isInView: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={isInView ? "always" : "never"}
      camera={{ position: [0, 0.85, 3.0], fov: 35, near: 0.1, far: 30 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <color attach="background" args={["#0b0e13"]} />
      <fog attach="fog" args={["#0b0e13", 6.5, 14]} />

      {/* Multi-Panel Studio Reflection Map (zero network requests) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[3.5, 5, 3]}
          scale={[6, 2.2, 1]}
          rotation={[Math.PI / 4, 0.4, 0]}
          color="#edf2f8"
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[-4, 2.5, -2.5]}
          scale={[5, 3.2, 1]}
          rotation={[0, Math.PI / 2, 0]}
          color="#8fa0b5"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[0, 6, -4]}
          scale={[8, 2, 1]}
          rotation={[Math.PI / 3, 0, 0]}
          color="#cfd8e3"
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          position={[0, -4, 2]}
          scale={[8, 4, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#2c3440"
        />
      </Environment>

      <ambientLight intensity={0.22} color="#b4becb" />
      <directionalLight position={[4, 6, 3.5]} intensity={2.4} color="#f3f6fa" castShadow />
      <directionalLight position={[-4.5, 2, -3]} intensity={0.95} color="#7e8ea3" />
      <pointLight position={[0, -1.6, 2.2]} intensity={0.55} color="#e85d1a" />

      <InspectionTurntable sectionCut={sectionCut} />

      <TurntablePart
        slotKey={slotKey}
        exploded={exploded}
        sectionCut={sectionCut}
        autoRotate={!reducedMotion}
        reducedMotion={reducedMotion}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={1.9}
        maxDistance={4.8}
        minPolarAngle={0.32}
        maxPolarAngle={Math.PI / 1.88}
        dampingFactor={0.07}
        enableDamping={!reducedMotion}
      />
    </Canvas>
  );
}
