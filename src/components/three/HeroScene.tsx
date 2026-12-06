"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { siteContent } from "@/content/siteContent";
import {
  GearCaseAssembly,
  RailwayBogieAssembly,
  SandMouldHalves,
} from "./ProceduralParts";
import { ModelSlot } from "./ModelSlot";
import {
  HEAT_HAZE_FRAGMENT,
  HEAT_HAZE_VERTEX,
  MOLTEN_STREAM_FRAGMENT,
  MOLTEN_STREAM_VERTEX,
  SPARKS_FRAGMENT,
  SPARKS_VERTEX,
  createMoltenSolidificationMaterial,
} from "./shaders";

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Spheroidal Graphite (S.G.) Iron Microstructure Cluster (State 5)
 * Faceted graphite nodules ringed by bull's-eye ferrite halos and
 * matrix stress-dispersion filaments.
 */
function SGIronMicrostructure({
  visibilityRef,
}: {
  visibilityRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const haloRef = useRef<THREE.InstancedMesh>(null);

  const count = 46;
  const { nodules, connectionGeo } = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.22 + ((i * 7) % 11) * 0.045;
      items.push({
        pos: [
          Math.sin(phi) * Math.cos(theta) * r * 1.35,
          Math.cos(phi) * r * 0.85,
          Math.sin(phi) * Math.sin(theta) * r * 1.15,
        ],
        scale: 0.038 + ((i * 3) % 5) * 0.011,
      });
    }

    // Build ferrite stress-dispersion network lines between adjacent nodules
    const linePts: number[] = [];
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = items[i].pos[0] - items[j].pos[0];
        const dy = items[i].pos[1] - items[j].pos[1];
        const dz = items[i].pos[2] - items[j].pos[2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 0.42) {
          linePts.push(...items[i].pos, ...items[j].pos);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));

    return { nodules: items, connectionGeo: geo };
  }, []);

  useEffect(() => {
    return () => {
      connectionGeo.dispose();
    };
  }, [connectionGeo]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const vis = visibilityRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = vis > 0.02;
    if (!groupRef.current.visible) return;

    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.14;

    if (instancedRef.current && haloRef.current) {
      for (let i = 0; i < count; i++) {
        const n = nodules[i];
        dummy.position.set(n.pos[0], n.pos[1], n.pos[2]);
        const s = n.scale * (0.2 + 0.8 * vis);
        dummy.scale.setScalar(s);
        dummy.rotation.set(i * 0.4, t * 0.2, i * 0.2);
        dummy.updateMatrix();
        instancedRef.current.setMatrixAt(i, dummy.matrix);

        dummy.scale.setScalar(s * 1.65);
        dummy.updateMatrix();
        haloRef.current.setMatrixAt(i, dummy.matrix);
      }
      instancedRef.current.instanceMatrix.needsUpdate = true;
      haloRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Spheroidal Graphite Nodules */}
      <instancedMesh ref={instancedRef} args={[undefined, undefined, count]}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial
          color="#171b22"
          roughness={0.26}
          metalness={0.88}
          emissive="#4f5b6d"
          emissiveIntensity={0.34}
        />
      </instancedMesh>
      {/* Bull's-Eye Ferrite Matrix Shell */}
      <instancedMesh ref={haloRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial
          color="#9ba3ae"
          transparent
          opacity={0.18}
          roughness={0.35}
          metalness={0.72}
          wireframe
        />
      </instancedMesh>
      {/* Ferrite Matrix Stress-Dispersion Network */}
      <lineSegments geometry={connectionGeo}>
        <lineBasicMaterial color="#9ba3ae" transparent opacity={0.26} />
      </lineSegments>
      {/* Core Ductile Matrix Field Containment Halo */}
      <mesh>
        <sphereGeometry args={[0.92, 28, 28]} />
        <meshBasicMaterial color="#e85d1a" transparent opacity={0.06} wireframe />
      </mesh>
    </group>
  );
}

/**
 * Tilting Foundry Pouring Ladle, GLSL Molten Iron Stream & Heat Haze (State 4)
 */
function MoltenPourStream({
  intensityRef,
}: {
  intensityRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ladleRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);

  const streamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: MOLTEN_STREAM_VERTEX,
        fragmentShader: MOLTEN_STREAM_FRAGMENT,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
        },
      }),
    []
  );

  const hazeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HEAT_HAZE_VERTEX,
        fragmentShader: HEAT_HAZE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0 },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      streamMat.dispose();
      hazeMat.dispose();
    };
  }, [streamMat, hazeMat]);

  useFrame(({ clock }) => {
    const v = intensityRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = v > 0.02;
    if (!groupRef.current.visible) return;

    const t = clock.getElapsedTime();
    streamMat.uniforms.uTime.value = t;
    streamMat.uniforms.uIntensity.value = v;
    hazeMat.uniforms.uTime.value = t;
    hazeMat.uniforms.uIntensity.value = v;

    if (ladleRef.current) {
      ladleRef.current.rotation.z = -0.58 - v * 0.14;
    }
    if (streamRef.current) {
      const wobble = 0.94 + Math.sin(t * 24.0) * 0.06;
      streamRef.current.scale.set(wobble, 1, wobble);
    }
    if (rippleRef.current) {
      const s = 0.85 + Math.sin(t * 14.0) * 0.18;
      rippleRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Tilting Refractory Foundry Pouring Ladle */}
      <group ref={ladleRef} position={[-0.78, 1.46, 0]} rotation={[0, 0, -0.62]}>
        {/* Outer steel ladle shell */}
        <mesh>
          <cylinderGeometry args={[0.27, 0.22, 0.48, 28]} />
          <meshStandardMaterial color="#1f242c" roughness={0.75} metalness={0.62} />
        </mesh>
        {/* Refractory collar band */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.285, 0.285, 0.08, 28]} />
          <meshStandardMaterial color="#363d48" roughness={0.55} metalness={0.72} />
        </mesh>
        {/* Pouring spout lip */}
        <mesh position={[0.24, 0.21, 0]} rotation={[0, 0, -0.45]}>
          <boxGeometry args={[0.14, 0.08, 0.11]} />
          <meshStandardMaterial color="#2b221c" roughness={0.92} metalness={0.12} />
        </mesh>
        {/* Tilting bail arm */}
        <mesh position={[0, 0.34, 0]}>
          <torusGeometry args={[0.26, 0.018, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#58616e" roughness={0.45} metalness={0.85} />
        </mesh>
        {/* Molten iron surface inside ladle */}
        <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.23, 24]} />
          <meshBasicMaterial color="#ff9d42" />
        </mesh>
      </group>

      {/* GLSL Animated Liquid-Iron Pour Stream entering Cope Sprue Basin */}
      <mesh ref={streamRef} position={[-0.44, 0.98, 0]} material={streamMat}>
        <cylinderGeometry args={[0.036, 0.056, 0.96, 20, 12]} />
      </mesh>

      {/* Sprue Pool Splash & Ripple */}
      <mesh position={[-0.42, 0.67, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.14, 24]} />
        <meshBasicMaterial color="#ffe4a1" />
      </mesh>
      <mesh ref={rippleRef} position={[-0.42, 0.675, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.17, 28]} />
        <meshBasicMaterial color="#ff6a1a" transparent opacity={0.7} />
      </mesh>

      {/* Convective Heat Haze Curtain */}
      <mesh position={[0, 0.45, 0.56]} material={hazeMat}>
        <planeGeometry args={[2.8, 2.2]} />
      </mesh>
    </group>
  );
}

/**
 * Foundry Sparks GPU Particle System (State 4)
 */
function FoundrySparks({
  intensityRef,
}: {
  intensityRef: React.MutableRefObject<number>;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const num = 190;
    const positions = new Float32Array(num * 3);
    const seeds = new Float32Array(num);
    for (let i = 0; i < num; i++) {
      positions[i * 3] = -0.35 + Math.sin(i * 12.9898) * 0.85;
      positions[i * 3 + 1] = -0.25 + ((i * 19) % 10) * 0.06;
      positions[i * 3 + 2] = Math.cos(i * 78.233) * 0.55;
      seeds[i] = ((i * 37) % 100) / 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: SPARKS_VERTEX,
      fragmentShader: SPARKS_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
      },
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const intensity = intensityRef.current;
    if (!pointsRef.current) return;
    pointsRef.current.visible = intensity > 0.02;
    material.uniforms.uTime.value = clock.getElapsedTime();
    material.uniforms.uIntensity.value = intensity;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} visible={false} />;
}

/**
 * CNC Spindle Cutter & Volumetric Laser Metrology Scan Curtain (State 6)
 */
function MachiningToolpaths({
  visibilityRef,
  scanActiveRef,
  scanXRef,
}: {
  visibilityRef: React.MutableRefObject<number>;
  scanActiveRef: React.MutableRefObject<number>;
  scanXRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const spindleRef = useRef<THREE.Group>(null);
  const scanCurtainRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const v = visibilityRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = v > 0.02;
    if (!groupRef.current.visible) return;

    const t = clock.getElapsedTime() * 2.1;
    if (spindleRef.current) {
      spindleRef.current.position.set(
        -0.38 + Math.cos(t) * 0.26,
        -0.02 + Math.sin(t) * 0.26,
        0.44
      );
      spindleRef.current.rotation.y = t * 4.5;
    }

    if (scanCurtainRef.current) {
      const scanVis = scanActiveRef.current;
      scanCurtainRef.current.visible = scanVis > 0.02;
      scanCurtainRef.current.position.x = scanXRef.current;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Orbiting CNC Toolpath Guides */}
      <mesh position={[-0.38, -0.02, 0.36]}>
        <torusGeometry args={[0.26, 0.006, 8, 56]} />
        <meshBasicMaterial color="#e85d1a" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.46, 0.14, 0.33]}>
        <torusGeometry args={[0.19, 0.006, 8, 44]} />
        <meshBasicMaterial color="#c8d0da" transparent opacity={0.72} />
      </mesh>

      {/* Multi-Axis CNC Spindle Holder & Carbide End-Mill */}
      <group ref={spindleRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* Stepped BT40-style Tool Holder */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.052, 0.068, 0.16, 20]} />
          <meshStandardMaterial color="#38404b" metalness={0.88} roughness={0.28} />
        </mesh>
        {/* Collet Chuck */}
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.032, 0.042, 0.08, 16]} />
          <meshStandardMaterial color="#8f98a6" metalness={0.92} roughness={0.22} />
        </mesh>
        {/* Fluted Carbide Cutter Tip */}
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.018, 0.014, 0.11, 10]} />
          <meshStandardMaterial
            color="#e85d1a"
            emissive="#e85d1a"
            emissiveIntensity={0.85}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Volumetric Laser Metrology Scan Plane */}
      <group ref={scanCurtainRef} visible={false}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.45, 1.55]} />
          <meshBasicMaterial
            color="#e85d1a"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[0, 0, 0.42]}>
          <boxGeometry args={[0.009, 1.55, 0.009]} />
          <meshBasicMaterial color="#ffd7ba" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Core 7-State Choreographed 3D Scene
 */
function HeroChoreography({
  progressRef,
  activeState,
}: {
  progressRef: React.MutableRefObject<number>;
  activeState: number;
}) {
  const { camera, size, scene } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const gearRef = useRef<THREE.Group>(null);
  const wireRef = useRef<THREE.Group>(null);
  const mouldRef = useRef<THREE.Group>(null);
  const copeRef = useRef<THREE.Group>(null);
  const dragRef = useRef<THREE.Group>(null);
  const bogieRef = useRef<THREE.Group>(null);

  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const moltenLightRef = useRef<THREE.PointLight>(null);
  const moltenBounceRef = useRef<THREE.PointLight>(null);

  const microVisRef = useRef(0);
  const sparksIntensityRef = useRef(0);
  const pourStreamRef = useRef(0);
  const toolpathVisRef = useRef(0);
  const scanActiveRef = useRef(0);
  const scanXRef = useRef(-1.25);

  const castShaderMat = useMemo(() => createMoltenSolidificationMaterial(0.0), []);
  const machinedShaderMat = useMemo(() => createMoltenSolidificationMaterial(1.0), []);

  useEffect(() => {
    return () => {
      castShaderMat.dispose();
      machinedShaderMat.dispose();
    };
  }, [castShaderMat, machinedShaderMat]);

  const callouts = siteContent.hero.states[5].calloutLabels;

  useFrame(({ clock }) => {
    const p = clamp01(progressRef.current);
    const t = clock.getElapsedTime();
    const isMobile = size.width < 768;
    const distMult = isMobile ? 1.24 : 1.0;

    // 7 state weight curves across p in [0..1]
    const wireAppear = smoothstep(0.08, 0.16, p) * (1 - smoothstep(0.24, 0.30, p));
    const solidAppear = smoothstep(0.20, 0.28, p);
    const mouldAppear = smoothstep(0.27, 0.33, p) * (1 - smoothstep(0.54, 0.60, p));
    const mouldClose = smoothstep(0.29, 0.40, p);
    const pourActive = smoothstep(0.41, 0.46, p) * (1 - smoothstep(0.54, 0.59, p));
    const pourFill = p < 0.41 ? 1.0 : smoothstep(0.41, 0.50, p);
    const solidification = smoothstep(0.44, 0.58, p);
    const structureDive = smoothstep(0.55, 0.62, p) * (1 - smoothstep(0.67, 0.72, p));
    const machiningActive = smoothstep(0.69, 0.75, p);
    const scanSweepActive = smoothstep(0.72, 0.76, p) * (1 - smoothstep(0.84, 0.88, p));
    const bogieAppear = smoothstep(0.84, 0.92, p);

    const scanLocal = clamp01((p - 0.71) / 0.14);
    const scanX = -1.25 + scanLocal * 2.5;
    const solidOpacity = solidAppear * (1 - structureDive * 0.88);

    for (const mat of [castShaderMat, machinedShaderMat]) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uMoltenMix.value = pourActive;
      mat.uniforms.uSolidification.value = solidification;
      mat.uniforms.uPourFill.value = pourFill;
      mat.uniforms.uMachinedMix.value = machiningActive;
      mat.uniforms.uScanActive.value = scanSweepActive;
      mat.uniforms.uScanProgress.value = scanX;
      mat.uniforms.uOpacity.value = solidOpacity;
    }

    if (wireRef.current) {
      wireRef.current.visible = wireAppear > 0.01;
    }

    if (gearRef.current) {
      gearRef.current.visible = solidAppear > 0.01;
    }

    if (mouldRef.current) {
      mouldRef.current.visible = mouldAppear > 0.01;
      const openNow = 1 - mouldClose;
      const yOff = 0.34 + openNow * 0.95;
      if (copeRef.current) copeRef.current.position.y = yOff;
      if (dragRef.current) dragRef.current.position.y = -yOff;
    }

    if (bogieRef.current) {
      bogieRef.current.visible = bogieAppear > 0.01;
      bogieRef.current.position.y = THREE.MathUtils.lerp(-0.9, -0.05, bogieAppear);
    }

    microVisRef.current = structureDive;
    sparksIntensityRef.current = pourActive;
    pourStreamRef.current = pourActive * (1 - smoothstep(0.50, 0.56, p));
    toolpathVisRef.current = machiningActive * (1 - bogieAppear);
    scanActiveRef.current = scanSweepActive;
    scanXRef.current = scanX;

    // During State 4 (POUR), molten metal is the ONLY light source
    const studioStrength = 1 - pourActive * 0.96;
    scene.environmentIntensity = 0.92 * studioStrength;
    if (rimLightRef.current) rimLightRef.current.intensity = 2.6 * studioStrength;
    if (fillLightRef.current) fillLightRef.current.intensity = 0.78 * studioStrength;
    if (ambientRef.current) ambientRef.current.intensity = 0.22 * studioStrength;
    if (moltenLightRef.current) {
      moltenLightRef.current.intensity = pourActive * (9.2 + Math.sin(t * 9.5) * 1.2);
    }
    if (moltenBounceRef.current) {
      moltenBounceRef.current.intensity = pourActive * 4.5;
    }

    if (rootRef.current) {
      const baseRotY =
        -0.18 +
        smoothstep(0.10, 0.30, p) * 0.50 +
        smoothstep(0.55, 0.75, p) * -0.38 +
        smoothstep(0.84, 1.00, p) * 0.24;
      const baseRotX =
        0.10 +
        smoothstep(0.25, 0.45, p) * 0.14 -
        smoothstep(0.75, 0.95, p) * 0.06;

      rootRef.current.rotation.y = baseRotY;
      rootRef.current.rotation.x = baseRotX;
      // Frame the 3D assembly slightly right on desktop so left editorial text stays clear; center on mobile stage
      rootRef.current.position.x = isMobile ? 0 : 0.56 * (1 - bogieAppear * 0.55);
    }

    const camZ =
      (3.55 - structureDive * 2.15 + bogieAppear * 2.35) * distMult;
    const camY = 0.46 - structureDive * 0.36 + bogieAppear * 0.68;
    const camX = bogieAppear * 0.22;

    camera.position.set(camX, camY, camZ);
    camera.lookAt(bogieAppear * 0.15, 0, 0);
  });

  return (
    <>
      <color attach="background" args={["#0a0c0f"]} />
      <fog attach="fog" args={["#0a0c0f", 5.8, 14.0]} />

      {/* Procedural Studio Reflection Map (zero network requests) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[3, 5, 3]}
          scale={[6, 2.2, 1]}
          rotation={[Math.PI / 4, 0.4, 0]}
          color="#edf2f8"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-4, 2, -3]}
          scale={[5, 3, 1]}
          rotation={[0, Math.PI / 2, 0]}
          color="#899ab0"
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          position={[0, -4, 2]}
          scale={[8, 4, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          color="#303844"
        />
      </Environment>

      {/* Studio Lights (dimmed to zero during Pour) */}
      <ambientLight ref={ambientRef} intensity={0.22} color="#b0bac6" />
      <directionalLight
        ref={rimLightRef}
        position={[4, 6, 3.5]}
        intensity={2.6}
        color="#eef3f8"
        castShadow
      />
      <directionalLight
        ref={fillLightRef}
        position={[-4, -2, -3]}
        intensity={0.78}
        color="#6a788b"
      />

      {/* Molten Iron Light Source (State 4) */}
      <pointLight
        ref={moltenLightRef}
        position={[-0.1, 0.25, 0.55]}
        intensity={0}
        distance={7.5}
        decay={1.6}
        color="#ff6a1a"
      />
      <pointLight
        ref={moltenBounceRef}
        position={[-0.4, -0.35, -0.5]}
        intensity={0}
        distance={5.5}
        decay={1.9}
        color="#e85d1a"
      />

      <group ref={rootRef}>
        {/* Clean CAD Crease Edge Phase (State 2) */}
        <group ref={wireRef}>
          <ModelSlot
            slotKey="gear-case"
            fallback={<GearCaseAssembly wireframe wireOpacity={0.76} />}
          />
        </group>

        {/* Solid / Molten / Machined Hero Gear Case */}
        <group ref={gearRef}>
          <ModelSlot
            slotKey="gear-case"
            overrideMaterial={castShaderMat}
            fallback={
              <GearCaseAssembly
                material={castShaderMat}
                machinedMaterial={machinedShaderMat}
              />
            }
          />
        </group>

        {/* Sand Mould Cope & Drag Halves (States 3–4) */}
        <group ref={mouldRef}>
          <SandMouldHalves
            copeRef={copeRef}
            dragRef={dragRef}
            openAmount={1 - smoothstep(0.29, 0.40, clamp01(progressRef.current))}
            sectionFade={activeState === 3}
          />
        </group>

        {/* Tilting Pouring Ladle, Molten Stream, Heat Haze & Sparks (State 4) */}
        <MoltenPourStream intensityRef={pourStreamRef} />
        <FoundrySparks intensityRef={sparksIntensityRef} />

        {/* S.G. Iron Spheroidal Graphite Microstructure (State 5) */}
        <SGIronMicrostructure visibilityRef={microVisRef} />

        {/* CNC Spindle Cutter & Volumetric Laser Scan Plane (State 6) */}
        <MachiningToolpaths
          visibilityRef={toolpathVisRef}
          scanActiveRef={scanActiveRef}
          scanXRef={scanXRef}
        />

        {/* Metrology Callout Pins (State 6) */}
        {activeState === 5 &&
          callouts.map((c, idx) => (
            <Html
              key={idx}
              position={c.position}
              center
              distanceFactor={4.5}
              zIndexRange={[10, 0]}
            >
              <div className="pointer-events-none select-none border border-[#9ba3ae]/40 bg-[#0a0c0f]/90 px-2.5 py-1.5 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#e85d1a]">
                  <span className="inline-block h-1.5 w-1.5 bg-[#e85d1a]" />
                  {c.label}
                </div>
                <div className="font-mono text-[10px] tracking-[0.08em] text-[#eceee9]">
                  {c.value}
                </div>
              </div>
            </Html>
          ))}

        {/* Railway Bogie Assembly (State 7) */}
        <group ref={bogieRef} visible={false}>
          <ModelSlot
            slotKey="bogie"
            fallback={<RailwayBogieAssembly />}
          />
        </group>
      </group>
    </>
  );
}

export function HeroScene({
  progressRef,
  activeState,
  isInView,
}: {
  progressRef: React.MutableRefObject<number>;
  activeState: number;
  isInView: boolean;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={isInView ? "always" : "never"}
      camera={{ position: [0, 0.46, 3.55], fov: 38, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
      className="h-full w-full"
    >
      <HeroChoreography progressRef={progressRef} activeState={activeState} />
    </Canvas>
  );
}
