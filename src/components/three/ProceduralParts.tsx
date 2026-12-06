"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ModelSlotKey } from "@/content/siteContent";
import {
  createCastIronTexture,
  createMachinedSteelTexture,
  createSandGrainTexture,
} from "./ProceduralTextures";

export const SECTION_CLIP_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02);

interface PartProps {
  material?: THREE.Material;
  machinedMaterial?: THREE.Material;
  wireframe?: boolean;
  wireOpacity?: number;
  exploded?: number; // 0..1
  sectionCut?: boolean;
  castShadow?: boolean;
}

/**
 * Shared foundry & precision machining PBR materials with procedural micro-textures
 * and clean local section-cut clipping plane support.
 */
function useFoundryMaterials(sectionCut = false) {
  const castTex = useMemo(() => createCastIronTexture(256), []);
  const machTex = useMemo(() => createMachinedSteelTexture(256), []);

  const materials = useMemo(() => {
    const clip = sectionCut ? [SECTION_CLIP_PLANE] : [];
    const side = sectionCut ? THREE.DoubleSide : THREE.FrontSide;

    const castMat = new THREE.MeshStandardMaterial({
      color: "#232830",
      roughness: 0.84,
      metalness: 0.46,
      bumpMap: castTex,
      bumpScale: 0.016,
      roughnessMap: castTex,
      clippingPlanes: clip,
      clipShadows: true,
      side,
    });

    const machinedMat = new THREE.MeshStandardMaterial({
      color: "#b0b9c4",
      roughness: 0.25,
      metalness: 0.92,
      bumpMap: machTex,
      bumpScale: 0.006,
      roughnessMap: machTex,
      clippingPlanes: clip,
      clipShadows: true,
      side,
    });

    const gearMat = new THREE.MeshStandardMaterial({
      color: "#66707d",
      roughness: 0.30,
      metalness: 0.90,
      bumpMap: machTex,
      bumpScale: 0.004,
      clippingPlanes: clip,
      clipShadows: true,
      side,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: "#9e7942",
      roughness: 0.30,
      metalness: 0.88,
      bumpMap: machTex,
      bumpScale: 0.005,
      clippingPlanes: clip,
      clipShadows: true,
      side,
    });

    const boltMat = new THREE.MeshStandardMaterial({
      color: "#151920",
      roughness: 0.38,
      metalness: 0.85,
      clippingPlanes: clip,
      clipShadows: true,
      side,
    });

    const sightGlassMat = new THREE.MeshStandardMaterial({
      color: "#b86b1a",
      roughness: 0.14,
      metalness: 0.22,
      emissive: "#522404",
      emissiveIntensity: 0.35,
      clippingPlanes: clip,
      side,
    });

    return { castMat, machinedMat, gearMat, bronzeMat, boltMat, sightGlassMat };
  }, [castTex, machTex, sectionCut]);

  useEffect(() => {
    return () => {
      materials.castMat.dispose();
      materials.machinedMat.dispose();
      materials.gearMat.dispose();
      materials.bronzeMat.dispose();
      materials.boltMat.dispose();
      materials.sightGlassMat.dispose();
    };
  }, [materials]);

  useEffect(() => {
    return () => {
      castTex.dispose();
      machTex.dispose();
    };
  }, [castTex, machTex]);

  return materials;
}

/**
 * Custom 3D Helical Curve for realistic bogie coil springs
 */
class HelixCurve extends THREE.Curve<THREE.Vector3> {
  radius: number;
  height: number;
  turns: number;

  constructor(radius = 0.08, height = 0.24, turns = 4.5) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const angle = t * Math.PI * 2 * this.turns;
    const x = Math.cos(angle) * this.radius;
    const z = Math.sin(angle) * this.radius;
    const y = (t - 0.5) * this.height;
    return optionalTarget.set(x, y, z);
  }
}

/**
 * Helper to build sculpted tear-drop gear case half profile (upper or lower)
 */
function buildGearCaseShellGeometry(half: "upper" | "lower", depth = 0.46): THREE.ExtrudeGeometry {
  const axX = -0.38;
  const axY = -0.02;
  const axR = 0.54;
  const pinX = 0.46;
  const pinY = 0.14;
  const pinR = 0.36;

  const slope = Math.atan2(pinY - axY, pinX - axX);
  const shape = new THREE.Shape();

  if (half === "upper") {
    const startAngle = slope + Math.PI;
    shape.absarc(axX, axY, axR, startAngle, slope + Math.PI / 2, true);
    shape.lineTo(
      pinX + Math.cos(slope + Math.PI / 2) * pinR,
      pinY + Math.sin(slope + Math.PI / 2) * pinR
    );
    shape.absarc(pinX, pinY, pinR, slope + Math.PI / 2, slope, true);
    shape.closePath();
  } else {
    const startAngle = slope;
    shape.absarc(pinX, pinY, pinR, startAngle, slope - Math.PI / 2, true);
    shape.lineTo(
      axX + Math.cos(slope - Math.PI / 2) * axR,
      axY + Math.sin(slope - Math.PI / 2) * axR
    );
    shape.absarc(axX, axY, axR, slope - Math.PI / 2, slope + Math.PI, true);
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 4,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to build involute-style spur gear geometry
 */
function buildGearGeometry(outerR: number, teeth: number, thickness: number, boreR: number): THREE.ExtrudeGeometry {
  const innerR = outerR - 0.052;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.72;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

/**
 * Helper for stepped lathe-turned bearing collar
 */
function buildBearingCollarGeometry(innerR: number, outerR: number, depth: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(innerR, 0),
    new THREE.Vector2(outerR - 0.02, 0),
    new THREE.Vector2(outerR, 0.018),
    new THREE.Vector2(outerR, depth * 0.6),
    new THREE.Vector2(outerR - 0.045, depth * 0.65),
    new THREE.Vector2(outerR - 0.045, depth),
    new THREE.Vector2(innerR, depth),
    new THREE.Vector2(innerR, depth * 0.15),
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Helper to build contoured perimeter split-flange hugging the teardrop gear case silhouette
 */
function buildGearCaseFlangeGeometry(): THREE.ExtrudeGeometry {
  const axX = -0.38;
  const axY = -0.02;
  const axR = 0.62;
  const pinX = 0.46;
  const pinY = 0.14;
  const pinR = 0.44;
  const slope = Math.atan2(pinY - axY, pinX - axX);

  const shape = new THREE.Shape();
  shape.absarc(axX, axY, axR, slope + Math.PI / 2, slope + (Math.PI * 3) / 2, false);
  shape.lineTo(
    pinX + Math.cos(slope - Math.PI / 2) * pinR,
    pinY + Math.sin(slope - Math.PI / 2) * pinR
  );
  shape.absarc(pinX, pinY, pinR, slope - Math.PI / 2, slope + Math.PI / 2, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.048,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 32,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Helper for sculpted domed housing cheek on axle & pinion chambers
 */
function buildDomedCheekGeometry(innerR: number, outerR: number, bulgeDepth: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(innerR, 0),
    new THREE.Vector2(innerR + 0.03, bulgeDepth),
    new THREE.Vector2(outerR * 0.72, bulgeDepth),
    new THREE.Vector2(outerR * 0.90, bulgeDepth * 0.62),
    new THREE.Vector2(outerR, 0.015),
    new THREE.Vector2(outerR, 0),
  ];
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Traction Motor Gear Case (Hero & Product #4)
 */
export function GearCaseAssembly({
  material,
  machinedMaterial,
  wireframe = false,
  wireOpacity = 0.68,
  exploded = 0,
  sectionCut = false,
}: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const castMat = material ?? mats.castMat;
  const machMat = machinedMaterial ?? mats.machinedMat;
  const fastenerMat = material ?? mats.boltMat;

  const {
    upperShellGeo,
    lowerShellGeo,
    flangeGeo,
    axleCheekGeo,
    pinionCheekGeo,
    upperEdgesGeo,
    lowerEdgesGeo,
    flangeEdgesGeo,
    axleCheekEdgesGeo,
    axleCollarGeo,
    pinionCollarGeo,
    bullGearGeo,
    pinionGearGeo,
  } = useMemo(() => {
    const upper = buildGearCaseShellGeometry("upper", 0.44);
    const lower = buildGearCaseShellGeometry("lower", 0.46);
    const flange = buildGearCaseFlangeGeometry();
    const axCheek = buildDomedCheekGeometry(0.24, 0.49, 0.095);
    const pinCheek = buildDomedCheekGeometry(0.15, 0.32, 0.085);

    const uEdges = new THREE.EdgesGeometry(upper, 18);
    const lEdges = new THREE.EdgesGeometry(lower, 18);
    const fEdges = new THREE.EdgesGeometry(flange, 18);
    const cEdges = new THREE.EdgesGeometry(axCheek, 20);

    const axCol = buildBearingCollarGeometry(0.18, 0.34, 0.11);
    const pinCol = buildBearingCollarGeometry(0.11, 0.23, 0.10);
    const bull = buildGearGeometry(0.39, 26, 0.18, 0.14);
    const pin = buildGearGeometry(0.21, 15, 0.18, 0.08);
    return {
      upperShellGeo: upper,
      lowerShellGeo: lower,
      flangeGeo: flange,
      axleCheekGeo: axCheek,
      pinionCheekGeo: pinCheek,
      upperEdgesGeo: uEdges,
      lowerEdgesGeo: lEdges,
      flangeEdgesGeo: fEdges,
      axleCheekEdgesGeo: cEdges,
      axleCollarGeo: axCol,
      pinionCollarGeo: pinCol,
      bullGearGeo: bull,
      pinionGearGeo: pin,
    };
  }, []);

  useEffect(() => {
    return () => {
      upperShellGeo.dispose();
      lowerShellGeo.dispose();
      flangeGeo.dispose();
      axleCheekGeo.dispose();
      pinionCheekGeo.dispose();
      upperEdgesGeo.dispose();
      lowerEdgesGeo.dispose();
      flangeEdgesGeo.dispose();
      axleCheekEdgesGeo.dispose();
      axleCollarGeo.dispose();
      pinionCollarGeo.dispose();
      bullGearGeo.dispose();
      pinionGearGeo.dispose();
    };
  }, [
    upperShellGeo,
    lowerShellGeo,
    flangeGeo,
    axleCheekGeo,
    pinionCheekGeo,
    upperEdgesGeo,
    lowerEdgesGeo,
    flangeEdgesGeo,
    axleCheekEdgesGeo,
    axleCollarGeo,
    pinionCollarGeo,
    bullGearGeo,
    pinionGearGeo,
  ]);

  const edgeLineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#d4dce6",
        transparent: true,
        opacity: wireOpacity,
      }),
    [wireOpacity]
  );

  const cadGhostMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#151a22",
        transparent: true,
        opacity: wireOpacity * 0.42,
        depthWrite: false,
      }),
    [wireOpacity]
  );

  useEffect(() => {
    return () => {
      edgeLineMat.dispose();
      cadGhostMat.dispose();
    };
  }, [edgeLineMat, cadGhostMat]);

  const activeCast = wireframe ? cadGhostMat : castMat;
  const activeMach = wireframe ? cadGhostMat : machMat;
  const activeBolt = wireframe ? cadGhostMat : fastenerMat;

  const expY = exploded * 0.38;
  const expZ = exploded * 0.32;
  const slopeAngle = Math.atan2(0.16, 0.84);

  // Bolts hugging the contoured perimeter flange
  const flangeBoltCoords: [number, number][] = [
    [-0.86, 0.0],
    [-0.74, -0.34],
    [-0.74, 0.34],
    [-0.38, -0.52],
    [-0.38, 0.52],
    [0.02, -0.45],
    [0.02, 0.45],
    [0.44, -0.36],
    [0.44, 0.36],
    [0.80, 0.0],
  ];

  return (
    <group name="gear-case-assembly">
      {/* Lower Cast Shell */}
      <group position={[0, -expY * 0.65, 0]}>
        <mesh geometry={lowerShellGeo} material={activeCast} castShadow receiveShadow />
        {wireframe && <lineSegments geometry={lowerEdgesGeo} material={edgeLineMat} />}

        {/* Domed Front & Back Housing Cheeks */}
        <mesh geometry={axleCheekGeo} material={activeCast} position={[-0.38, -0.02, 0.22]} />
        <mesh geometry={axleCheekGeo} material={activeCast} position={[-0.38, -0.02, -0.22]} rotation={[0, Math.PI, 0]} />
        <mesh geometry={pinionCheekGeo} material={activeCast} position={[0.46, 0.14, 0.21]} />
        <mesh geometry={pinionCheekGeo} material={activeCast} position={[0.46, 0.14, -0.21]} rotation={[0, Math.PI, 0]} />
        {wireframe && (
          <lineSegments geometry={axleCheekEdgesGeo} material={edgeLineMat} position={[-0.38, -0.02, 0.22]} />
        )}

        {/* Contoured Lower Split Mating Flange */}
        <mesh
          geometry={flangeGeo}
          material={activeMach}
          position={[0.0, 0.045, 0]}
          rotation={[0, 0, slopeAngle]}
          scale={[0.96, 1, 0.58]}
          castShadow
          receiveShadow
        />
        {wireframe && (
          <lineSegments
            geometry={flangeEdgesGeo}
            material={edgeLineMat}
            position={[0.0, 0.045, 0]}
            rotation={[0, 0, slopeAngle]}
            scale={[0.96, 1, 0.58]}
          />
        )}

        {/* External Radial Stiffening Gusset Ribs */}
        {[-0.24, 0.24].map((zOff, i) => (
          <group key={i} position={[0.02, -0.22, zOff]} rotation={[0, 0, slopeAngle * 0.85]}>
            <mesh material={activeCast} castShadow>
              <boxGeometry args={[0.96, 0.13, 0.048]} />
            </mesh>
          </group>
        ))}

        {/* Oil-Level Sight Glass & Cast Pad */}
        {!wireframe && (
          <group position={[-0.06, -0.16, 0.265]}>
            <mesh material={activeMach} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.058, 0.064, 0.036, 20]} />
            </mesh>
            <mesh material={mats.sightGlassMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]}>
              <cylinderGeometry args={[0.036, 0.036, 0.02, 16]} />
            </mesh>
          </group>
        )}

        {/* Bottom Oil Drain Plug Boss */}
        <mesh material={activeMach} position={[-0.38, -0.60, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.082, 0.11, 6]} />
        </mesh>
      </group>

      {/* Upper Cast Shell */}
      <group position={[0, expY, 0]}>
        <mesh geometry={upperShellGeo} material={activeCast} castShadow receiveShadow />
        {wireframe && <lineSegments geometry={upperEdgesGeo} material={edgeLineMat} />}

        {/* Contoured Upper Split Mating Flange */}
        <mesh
          geometry={flangeGeo}
          material={activeMach}
          position={[0.0, 0.095, 0]}
          rotation={[0, 0, slopeAngle]}
          scale={[0.96, 1, 0.58]}
          castShadow
        />

        {/* Top Lifting Lugs */}
        {[-0.25, 0.28].map((xPos, i) => (
          <mesh key={i} material={activeCast} position={[xPos, 0.56 + xPos * 0.18, 0]} castShadow>
            <torusGeometry args={[0.065, 0.024, 10, 20]} />
          </mesh>
        ))}

        {/* Top Oil Breather & Filler Cap */}
        <mesh material={activeMach} position={[0.46, 0.53, 0]}>
          <cylinderGeometry args={[0.055, 0.065, 0.09, 16]} />
        </mesh>

        {/* Cast Spec Nameplate Pad */}
        {!wireframe && (
          <mesh material={activeMach} position={[0.06, 0.30, 0.256]} rotation={[0, 0, slopeAngle]}>
            <boxGeometry args={[0.24, 0.09, 0.018]} />
          </mesh>
        )}

        {/* Contoured Perimeter Hex Bolts & Fastener Bosses */}
        {flangeBoltCoords.map(([bx, bz], idx) => {
          const by = 0.072 + bx * Math.tan(slopeAngle);
          return (
            <group key={idx} position={[bx, by, bz * 0.58]}>
              <mesh material={activeBolt} position={[0, 0.048, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.034, 6]} />
              </mesh>
              <mesh material={activeBolt} position={[0, -0.052, 0]}>
                <cylinderGeometry args={[0.023, 0.023, 0.028, 6]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Internal Bull Gear, Pinion Gear & Shaft Sleeves */}
      {!wireframe && (
        <group position={[0, 0, expZ * 0.2]}>
          <mesh geometry={bullGearGeo} material={mats.gearMat} position={[-0.38, -0.02, 0]} />
          <mesh geometry={pinionGearGeo} material={mats.gearMat} position={[0.46, 0.14, 0]} rotation={[0, 0, 0.21]} />
          <mesh material={mats.bronzeMat} rotation={[Math.PI / 2, 0, 0]} position={[-0.38, -0.02, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.52, 24]} />
          </mesh>
        </group>
      )}

      {/* Lathe-Turned Machined Axle Bearing Bore Collars + Bolt Rings */}
      <group position={[-0.38, -0.02, expZ]}>
        <mesh geometry={axleCollarGeo} material={activeMach} position={[0, 0, 0.28]} />
        <mesh
          geometry={axleCollarGeo}
          material={activeMach}
          position={[0, 0, -0.28 - expZ * 1.4]}
          rotation={[0, Math.PI, 0]}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              material={activeBolt}
              position={[Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.36]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.022, 0.022, 0.035, 6]} />
            </mesh>
          );
        })}
      </group>

      {/* Lathe-Turned Machined Pinion Bore Collars & Inspection Cover */}
      <group position={[0.46, 0.14, expZ * 1.25]}>
        <mesh geometry={pinionCollarGeo} material={activeMach} position={[0, 0, 0.26]} />
        <mesh
          geometry={pinionCollarGeo}
          material={activeMach}
          position={[0, 0, -0.26 - expZ * 1.4]}
          rotation={[0, Math.PI, 0]}
        />
        <group position={[-0.36, 0.24, 0.255]}>
          <mesh material={activeMach} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.135, 0.145, 0.036, 24]} />
          </mesh>
          <mesh material={activeBolt} position={[0, 0, 0.028]}>
            <boxGeometry args={[0.12, 0.026, 0.024]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Sand Mould Halves (Cope & Drag) for State 3 & State 4
 * Built with open front-quarter cutaway inspection cavity so the gear case
 * and surging molten metal remain dramatically visible inside the sand flask.
 */
export function SandMouldHalves({
  openAmount = 0,
  sectionFade = false,
  opacity = 1,
  copeRef,
  dragRef,
}: {
  openAmount?: number;
  sectionFade?: boolean;
  opacity?: number;
  copeRef?: React.RefObject<THREE.Group | null>;
  dragRef?: React.RefObject<THREE.Group | null>;
}) {
  const sandBump = useMemo(() => createSandGrainTexture(256), []);

  const sandMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2e251d",
        roughness: 0.96,
        metalness: 0.04,
        bumpMap: sandBump,
        bumpScale: 0.045,
        transparent: opacity < 0.99,
        opacity,
      }),
    [opacity, sandBump]
  );

  const frontSandCutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2e251d",
        roughness: 0.96,
        metalness: 0.04,
        bumpMap: sandBump,
        bumpScale: 0.045,
        transparent: true,
        opacity: sectionFade ? 0.16 : opacity * 0.72,
        depthWrite: !sectionFade,
      }),
    [opacity, sectionFade, sandBump]
  );

  const flaskMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#333a44",
        roughness: 0.58,
        metalness: 0.76,
        transparent: opacity < 0.99,
        opacity,
      }),
    [opacity]
  );

  useEffect(() => {
    return () => {
      sandBump.dispose();
      sandMat.dispose();
      frontSandCutMat.dispose();
      flaskMat.dispose();
    };
  }, [sandBump, sandMat, frontSandCutMat, flaskMat]);

  const offset = 0.34 + openAmount * 0.95;
  const flaskRibsX = [-0.95, -0.32, 0.32, 0.95];

  const renderSandShellHalf = (isTop: boolean) => (
    <>
      {/* Rear, Top/Bottom & Side Sand Cavity Walls (leaves center open for casting visibility) */}
      <mesh material={sandMat} position={[0, 0, -0.48]} castShadow receiveShadow>
        <boxGeometry args={[2.32, 0.54, 0.36]} />
      </mesh>
      <mesh material={sandMat} position={[-1.02, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.54, 1.30]} />
      </mesh>
      <mesh material={sandMat} position={[1.02, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.54, 1.30]} />
      </mesh>
      <mesh material={sandMat} position={[0, isTop ? 0.22 : -0.22, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.12, 0.88]} />
      </mesh>
      {/* Front cutaway sand slab (ghosted open in State 4 POUR to expose molten interior) */}
      <mesh material={frontSandCutMat} position={[0, 0, 0.56]}>
        <boxGeometry args={[1.76, 0.54, 0.18]} />
      </mesh>

      {/* Steel Flask Perimeter Frame */}
      {[-0.68, 0.68].map((z, idx) => (
        <mesh key={idx} material={flaskMat} position={[0, isTop ? 0.16 : -0.16, z]}>
          <boxGeometry args={[2.44, 0.24, 0.055]} />
        </mesh>
      ))}
      {[-1.2, 1.2].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh material={flaskMat}>
            <boxGeometry args={[0.055, 0.56, 1.42]} />
          </mesh>
          <mesh material={flaskMat} rotation={[0, 0, Math.PI / 2]} position={[x > 0 ? 0.1 : -0.1, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.16, 16]} />
          </mesh>
        </group>
      ))}
      {flaskRibsX.map((rx, i) => (
        <React.Fragment key={i}>
          <mesh material={flaskMat} position={[rx, 0, -0.72]}>
            <boxGeometry args={[0.045, 0.52, 0.06]} />
          </mesh>
          <mesh material={flaskMat} position={[rx, isTop ? 0.16 : -0.16, 0.72]}>
            <boxGeometry args={[0.045, 0.22, 0.05]} />
          </mesh>
        </React.Fragment>
      ))}
    </>
  );

  return (
    <group name="sand-mould-assembly">
      {/* Cope (Top Half) */}
      <group ref={copeRef} position={[0, offset, 0]}>
        {renderSandShellHalf(true)}
        {/* Pouring Sprue Basin & Feeder Riser Collar */}
        <mesh material={sandMat} position={[-0.42, 0.36, 0]}>
          <cylinderGeometry args={[0.18, 0.11, 0.22, 24]} />
        </mesh>
        <mesh material={sandMat} position={[0.52, 0.34, 0]}>
          <cylinderGeometry args={[0.12, 0.095, 0.18, 20]} />
        </mesh>
      </group>

      {/* Drag (Bottom Half) */}
      <group ref={dragRef} position={[0, -offset, 0]}>
        {renderSandShellHalf(false)}
        {/* Precision Flask Alignment Guide Pins */}
        {[-1.12, 1.12].map((x, idx) => (
          <mesh key={idx} material={flaskMat} position={[x, 0.38, 0]}>
            <cylinderGeometry args={[0.038, 0.042, 0.32, 14]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Railway Bogie Frame Assembly for State 7 (IN SERVICE)
 */
export function RailwayBogieAssembly({ opacity = 1 }: { opacity?: number }) {
  const frameMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1b2028",
        roughness: 0.64,
        metalness: 0.62,
        transparent: opacity < 0.99,
        opacity,
      }),
    [opacity]
  );

  const motorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2b323d",
        roughness: 0.52,
        metalness: 0.68,
        transparent: opacity < 0.99,
        opacity,
      }),
    [opacity]
  );

  const wheelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#86909d",
        roughness: 0.26,
        metalness: 0.92,
        transparent: opacity < 0.99,
        opacity,
      }),
    [opacity]
  );

  const railMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#525b68",
        roughness: 0.38,
        metalness: 0.86,
        transparent: opacity < 0.99,
        opacity: opacity * 0.92,
      }),
    [opacity]
  );

  const sleeperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#171a20",
        roughness: 0.94,
        metalness: 0.05,
        transparent: opacity < 0.99,
        opacity: opacity * 0.85,
      }),
    [opacity]
  );

  const { sideFrameGeo, wheelGeo, springGeo, railGeo } = useMemo(() => {
    const sfShape = new THREE.Shape();
    sfShape.moveTo(-1.75, 0.08);
    sfShape.lineTo(-1.35, 0.08);
    sfShape.lineTo(-1.25, 0.24);
    sfShape.lineTo(-0.55, 0.24);
    sfShape.lineTo(-0.32, 0.14);
    sfShape.lineTo(0.32, 0.14);
    sfShape.lineTo(0.55, 0.24);
    sfShape.lineTo(1.25, 0.24);
    sfShape.lineTo(1.35, 0.08);
    sfShape.lineTo(1.75, 0.08);
    sfShape.lineTo(1.75, 0.34);
    sfShape.lineTo(1.32, 0.40);
    sfShape.lineTo(0.42, 0.40);
    sfShape.lineTo(0.28, 0.30);
    sfShape.lineTo(-0.28, 0.30);
    sfShape.lineTo(-0.42, 0.40);
    sfShape.lineTo(-1.32, 0.40);
    sfShape.lineTo(-1.75, 0.34);
    sfShape.closePath();

    const sfGeo = new THREE.ExtrudeGeometry(sfShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    sfGeo.translate(0, -0.08, -0.07);

    const wPts = [
      new THREE.Vector2(0.11, -0.08),
      new THREE.Vector2(0.20, -0.08),
      new THREE.Vector2(0.22, -0.03),
      new THREE.Vector2(0.46, -0.03),
      new THREE.Vector2(0.48, -0.075),
      new THREE.Vector2(0.57, -0.075),
      new THREE.Vector2(0.635, -0.06),
      new THREE.Vector2(0.635, -0.035),
      new THREE.Vector2(0.565, -0.02),
      new THREE.Vector2(0.55, 0.075),
      new THREE.Vector2(0.47, 0.075),
      new THREE.Vector2(0.45, 0.03),
      new THREE.Vector2(0.22, 0.03),
      new THREE.Vector2(0.20, 0.08),
      new THREE.Vector2(0.11, 0.08),
    ];
    const wGeo = new THREE.LatheGeometry(wPts, 44);
    wGeo.rotateX(Math.PI / 2);

    const spGeo = new THREE.TubeGeometry(new HelixCurve(0.068, 0.21, 4.5), 48, 0.016, 8, false);

    const rShape = new THREE.Shape();
    rShape.moveTo(-0.065, -0.065);
    rShape.lineTo(0.065, -0.065);
    rShape.lineTo(0.065, -0.045);
    rShape.lineTo(0.016, -0.032);
    rShape.lineTo(0.016, 0.035);
    rShape.lineTo(0.042, 0.045);
    rShape.lineTo(0.042, 0.07);
    rShape.lineTo(-0.042, 0.07);
    rShape.lineTo(-0.042, 0.045);
    rShape.lineTo(-0.016, 0.035);
    rShape.lineTo(-0.016, -0.032);
    rShape.lineTo(-0.065, -0.045);
    rShape.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 7.4, bevelEnabled: false });
    rGeo.rotateY(Math.PI / 2);
    rGeo.translate(-3.7, 0, 0);

    return { sideFrameGeo: sfGeo, wheelGeo: wGeo, springGeo: spGeo, railGeo: rGeo };
  }, []);

  useEffect(() => {
    return () => {
      sideFrameGeo.dispose();
      wheelGeo.dispose();
      springGeo.dispose();
      railGeo.dispose();
      frameMat.dispose();
      motorMat.dispose();
      wheelMat.dispose();
      railMat.dispose();
      sleeperMat.dispose();
    };
  }, [sideFrameGeo, wheelGeo, springGeo, railGeo, frameMat, motorMat, wheelMat, railMat, sleeperMat]);

  return (
    <group name="railway-bogie-assembly" position={[0.25, -0.05, 0]}>
      {[-1.02, 1.02].map((zPos, i) => (
        <group key={i} position={[0, 0.06, zPos]}>
          <mesh geometry={sideFrameGeo} material={frameMat} castShadow />
          {[-1.15, 1.15].map((xPos, j) => (
            <group key={j} position={[xPos, -0.08, 0]}>
              <mesh material={frameMat}>
                <boxGeometry args={[0.34, 0.24, 0.22]} />
              </mesh>
              <mesh material={wheelMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, zPos > 0 ? 0.12 : -0.12]}>
                <cylinderGeometry args={[0.10, 0.10, 0.04, 16]} />
              </mesh>
              <mesh geometry={springGeo} material={wheelMat} position={[-0.14, 0.14, 0]} />
              <mesh geometry={springGeo} material={wheelMat} position={[0.14, 0.14, 0]} />
            </group>
          ))}
        </group>
      ))}

      <mesh material={frameMat} position={[0, 0.16, 0]}>
        <boxGeometry args={[0.52, 0.20, 2.08]} />
      </mesh>
      <mesh material={frameMat} position={[0.68, 0.16, 0]}>
        <boxGeometry args={[0.20, 0.14, 1.98]} />
      </mesh>

      <group position={[0.20, 0.12, -0.45]}>
        <mesh material={motorMat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.62, 28]} />
        </mesh>
        {[-0.22, -0.07, 0.08, 0.23].map((zOff, idx) => (
          <mesh key={idx} material={frameMat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, zOff]}>
            <torusGeometry args={[0.325, 0.018, 8, 28]} />
          </mesh>
        ))}
      </group>

      {[-1.15, 1.15].map((xPos, idx) => (
        <group key={idx} position={[xPos, -0.04, 0]}>
          <mesh material={wheelMat} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 2.18, 24]} />
          </mesh>
          {/* Axle-mounted ventilated brake disc rotors */}
          {[-0.42, 0.42].map((dz, bIdx) => (
            <group key={bIdx} position={[0, 0, dz]}>
              <mesh material={wheelMat} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.31, 0.31, 0.048, 32]} />
              </mesh>
              <mesh material={frameMat} position={[0.24, 0.14, 0]}>
                <boxGeometry args={[0.16, 0.18, 0.11]} />
              </mesh>
            </group>
          ))}
          {[-0.78, 0.78].map((zPos, wIdx) => (
            <mesh
              key={wIdx}
              geometry={wheelGeo}
              material={wheelMat}
              position={[0, 0, zPos]}
              rotation={[0, zPos > 0 ? Math.PI : 0, 0]}
            />
          ))}
        </group>
      ))}

      {/* Secondary bolster coil spring nests & hydraulic yaw dampers */}
      {[-0.92, 0.92].map((zPos, i) => (
        <group key={i} position={[0, 0.25, zPos]}>
          <mesh geometry={springGeo} material={wheelMat} position={[-0.18, 0.08, 0]} />
          <mesh geometry={springGeo} material={wheelMat} position={[0.18, 0.08, 0]} />
          <mesh material={motorMat} rotation={[0, 0, Math.PI / 2]} position={[0.42, 0.02, 0.08]}>
            <cylinderGeometry args={[0.036, 0.036, 0.56, 14]} />
          </mesh>
        </group>
      ))}

      {[-0.78, 0.78].map((zPos, idx) => (
        <mesh key={idx} geometry={railGeo} material={railMat} position={[0, -0.66, zPos]} />
      ))}
      {[-2.8, -2.0, -1.2, -0.4, 0.4, 1.2, 2.0, 2.8].map((sx, idx) => (
        <group key={idx} position={[sx, -0.78, 0]}>
          <mesh material={sleeperMat}>
            <boxGeometry args={[0.28, 0.11, 2.15]} />
          </mesh>
          {/* Rail tie-down clips */}
          {[-0.78, 0.78].map((rz, rIdx) => (
            <mesh key={rIdx} material={frameMat} position={[0, 0.068, rz]}>
              <boxGeometry args={[0.18, 0.03, 0.18]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Product #1: Boss
 * Heavy stepped cast-iron flange hub with radial stiffening gussets,
 * lathe-turned stepped shaft spigot, keyed bore sleeve, bronze bush & hex bolts.
 */
function BossPart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.36;

  const { castHubGeo, machinedPilotGeo, keyedRingGeo, gussetGeo } = useMemo(() => {
    // Main cast base flange + tapered neck
    const hubPts = [
      new THREE.Vector2(0.24, -0.34),
      new THREE.Vector2(0.84, -0.34),
      new THREE.Vector2(0.84, -0.20),
      new THREE.Vector2(0.79, -0.15),
      new THREE.Vector2(0.56, -0.15),
      new THREE.Vector2(0.51, 0.08),
      new THREE.Vector2(0.47, 0.24),
      new THREE.Vector2(0.24, 0.24),
      new THREE.Vector2(0.24, -0.34),
    ];
    const hub = new THREE.LatheGeometry(hubPts, 48);

    // Machined stepped shaft pilot collar
    const pilotPts = [
      new THREE.Vector2(0.20, 0.0),
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.45, 0.16),
      new THREE.Vector2(0.38, 0.19),
      new THREE.Vector2(0.38, 0.34),
      new THREE.Vector2(0.34, 0.37),
      new THREE.Vector2(0.20, 0.37),
      new THREE.Vector2(0.20, 0.0),
    ];
    const pilot = new THREE.LatheGeometry(pilotPts, 44);

    // Keyed retaining ring (with DIN keyway cutout)
    const ringShape = new THREE.Shape();
    ringShape.absarc(0, 0, 0.36, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.moveTo(0.20, -0.038);
    hole.lineTo(0.24, -0.038);
    hole.lineTo(0.24, 0.038);
    hole.lineTo(0.20, 0.038);
    hole.absarc(0, 0, 0.20, 0.19, Math.PI * 2 - 0.19, false);
    hole.closePath();
    ringShape.holes.push(hole);

    const kRing = new THREE.ExtrudeGeometry(ringShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    kRing.rotateX(Math.PI / 2);

    // Stiffening gusset rib
    const gShape = new THREE.Shape();
    gShape.moveTo(0.48, -0.15);
    gShape.lineTo(0.76, -0.15);
    gShape.lineTo(0.48, 0.18);
    gShape.closePath();
    const gGeo = new THREE.ExtrudeGeometry(gShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    gGeo.translate(0, 0, -0.0275);

    return { castHubGeo: hub, machinedPilotGeo: pilot, keyedRingGeo: kRing, gussetGeo: gGeo };
  }, []);

  useEffect(() => {
    return () => {
      castHubGeo.dispose();
      machinedPilotGeo.dispose();
      keyedRingGeo.dispose();
      gussetGeo.dispose();
    };
  }, [castHubGeo, machinedPilotGeo, keyedRingGeo, gussetGeo]);

  return (
    <group name="product-boss">
      <mesh geometry={castHubGeo} material={mats.castMat} castShadow receiveShadow />

      {/* 6 Radial Cast Stiffening Gussets */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          geometry={gussetGeo}
          material={mats.castMat}
          rotation={[0, (i / 6) * Math.PI * 2 + Math.PI / 6, 0]}
          castShadow
        />
      ))}

      {/* Machined Base Flange Rim */}
      <mesh material={mats.machinedMat} position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.025, 12, 40]} />
      </mesh>

      {/* Pressed Phosphor-Bronze Internal Sleeve Liner */}
      <mesh material={mats.bronzeMat} position={[0, -0.04 - exp * 0.55, 0]}>
        <cylinderGeometry args={[0.235, 0.235, 0.56, 36, 1, true]} />
      </mesh>

      {/* Machined Stepped Shaft Collar */}
      <mesh geometry={machinedPilotGeo} material={mats.machinedMat} position={[0, 0.21 + exp * 0.48, 0]} castShadow />

      {/* Keyed Locking Ring */}
      <mesh geometry={keyedRingGeo} material={mats.gearMat} position={[0, 0.62 + exp * 0.95, 0]} />

      {/* 6 Flange Hex Fasteners */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group
            key={i}
            position={[Math.cos(a) * 0.68, -0.11 + exp * 0.28, Math.sin(a) * 0.68]}
          >
            <mesh material={mats.machinedMat} position={[0, -0.03, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.03, 18]} />
            </mesh>
            <mesh material={mats.boltMat} position={[0, 0.015, 0]}>
              <cylinderGeometry args={[0.036, 0.036, 0.06, 6]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Product #2: Oil Guard Ring Segment
 * Twin split labyrinth oil-seal segments with 4 stepped oil-return knife edges,
 * cast dust-shield outer shroud, machined split-joint ears, dowel pins & clamping bolts.
 */
function OilGuardRingSegmentPart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.38;

  const { labyrinthHalfGeo, outerShroudHalfGeo } = useMemo(() => {
    const span = Math.PI * 0.92;
    // Stepped 4-tooth labyrinth cross-section
    const labPts = [
      new THREE.Vector2(0.50, -0.14),
      new THREE.Vector2(0.55, -0.14),
      new THREE.Vector2(0.55, -0.10),
      new THREE.Vector2(0.50, -0.08),
      new THREE.Vector2(0.50, -0.04),
      new THREE.Vector2(0.55, -0.02),
      new THREE.Vector2(0.55, 0.02),
      new THREE.Vector2(0.50, 0.04),
      new THREE.Vector2(0.50, 0.08),
      new THREE.Vector2(0.55, 0.10),
      new THREE.Vector2(0.55, 0.14),
      new THREE.Vector2(0.72, 0.14),
      new THREE.Vector2(0.74, 0.11),
      new THREE.Vector2(0.74, -0.11),
      new THREE.Vector2(0.72, -0.14),
      new THREE.Vector2(0.50, -0.14),
    ];
    const lab = new THREE.LatheGeometry(labPts, 44, 0.12, span);
    lab.rotateX(Math.PI / 2);

    // Outer cast oil-catcher housing ring
    const shPts = [
      new THREE.Vector2(0.72, -0.15),
      new THREE.Vector2(0.84, -0.15),
      new THREE.Vector2(0.86, -0.10),
      new THREE.Vector2(0.86, 0.10),
      new THREE.Vector2(0.84, 0.15),
      new THREE.Vector2(0.72, 0.15),
      new THREE.Vector2(0.72, -0.15),
    ];
    const sh = new THREE.LatheGeometry(shPts, 44, 0.12, span);
    sh.rotateX(Math.PI / 2);

    return { labyrinthHalfGeo: lab, outerShroudHalfGeo: sh };
  }, []);

  useEffect(() => {
    return () => {
      labyrinthHalfGeo.dispose();
      outerShroudHalfGeo.dispose();
    };
  }, [labyrinthHalfGeo, outerShroudHalfGeo]);

  return (
    <group name="product-oil-guard" rotation={[0.42, 0, 0]}>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * exp * 0.52, 0, 0]}
          rotation={[0, 0, side > 0 ? 0 : Math.PI]}
        >
          <mesh geometry={labyrinthHalfGeo} material={mats.machinedMat} castShadow />
          <mesh
            geometry={outerShroudHalfGeo}
            material={mats.castMat}
            position={[0, 0, side * exp * 0.15]}
            castShadow
          />

          {/* Split-Joint Bolting Lugs (Both ends of arc) */}
          {[0.12, Math.PI * 0.92 + 0.12].map((ang, k) => (
            <group
              key={k}
              position={[Math.sin(ang) * 0.78, Math.cos(ang) * 0.78, 0]}
              rotation={[0, 0, -ang]}
            >
              <mesh material={mats.machinedMat} castShadow>
                <boxGeometry args={[0.16, 0.22, 0.26]} />
              </mesh>
              <mesh material={mats.boltMat} position={[0, 0.12, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.08, 6]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Product #3: Control Arm
 * Tapered sculpted I-beam cast arm with recessed lightening pockets,
 * bored pivot eyes, pressed bronze silent-block sleeves & circlip collars.
 */
function ControlArmPart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.36;

  const { armBodyGeo, pocketRibGeo } = useMemo(() => {
    // Tapered dog-bone outer silhouette
    const shape = new THREE.Shape();
    shape.absarc(-0.78, 0, 0.30, Math.PI * 0.36, Math.PI * 1.64, false);
    shape.lineTo(0.78, -0.24);
    shape.absarc(0.78, 0, 0.24, -Math.PI * 0.42, Math.PI * 0.42, false);
    shape.closePath();

    const holeL = new THREE.Path();
    holeL.absarc(-0.78, 0, 0.165, 0, Math.PI * 2, true);
    shape.holes.push(holeL);

    const holeR = new THREE.Path();
    holeR.absarc(0.78, 0, 0.125, 0, Math.PI * 2, true);
    shape.holes.push(holeR);

    const body = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    body.translate(0, 0, -0.12);

    // Central raised flange rib spine
    const ribShape = new THREE.Shape();
    ribShape.moveTo(-0.48, -0.14);
    ribShape.lineTo(0.50, -0.10);
    ribShape.lineTo(0.50, 0.10);
    ribShape.lineTo(-0.48, 0.14);
    ribShape.closePath();

    const rib = new THREE.ExtrudeGeometry(ribShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    rib.translate(0, 0, -0.16);

    return { armBodyGeo: body, pocketRibGeo: rib };
  }, []);

  useEffect(() => {
    return () => {
      armBodyGeo.dispose();
      pocketRibGeo.dispose();
    };
  }, [armBodyGeo, pocketRibGeo]);

  return (
    <group name="product-control-arm" rotation={[0.42, 0.18, 0]}>
      <mesh geometry={armBodyGeo} material={mats.castMat} castShadow receiveShadow />
      <mesh geometry={pocketRibGeo} material={mats.castMat} castShadow />

      {/* Machined Pivot Eye Faces & Grease Nipple Bosses */}
      {[
        { x: -0.78, rOut: 0.28, rIn: 0.165 },
        { x: 0.78, rOut: 0.22, rIn: 0.125 },
      ].map((eye, idx) => (
        <group key={idx} position={[eye.x, 0, 0]}>
          <mesh material={mats.machinedMat} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[eye.rOut, eye.rOut, 0.34, 32, 1, true]} />
          </mesh>
          {/* Grease fitting on top of eye */}
          <mesh material={mats.machinedMat} position={[0, eye.rOut + 0.04, 0]}>
            <cylinderGeometry args={[0.028, 0.036, 0.07, 6]} />
          </mesh>
          {/* Pressed Phosphor-Bronze Bush Sleeve */}
          <mesh
            material={mats.bronzeMat}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, exp * (idx === 0 ? 1.1 : -1.1)]}
          >
            <cylinderGeometry args={[eye.rIn, eye.rIn, 0.40, 28]} />
          </mesh>
          {/* Hardened Steel Inner Pin + Circlip Collars */}
          <mesh
            material={mats.machinedMat}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, 0, -exp * (idx === 0 ? 0.9 : -0.9)]}
          >
            <cylinderGeometry args={[eye.rIn * 0.65, eye.rIn * 0.65, 0.48, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Product #5: Rotor Ring
 * Stepped annular alloy rotor ring with shrunk-fit locating shoulders,
 * keyed inner retaining hub, perimeter balancing pockets & 12 axial studs.
 */
function RotorRingPart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.42;

  const { outerRingGeo, innerHubGeo, clampRingGeo } = useMemo(() => {
    const outPts = [
      new THREE.Vector2(0.50, -0.15),
      new THREE.Vector2(0.86, -0.15),
      new THREE.Vector2(0.89, -0.12),
      new THREE.Vector2(0.89, 0.12),
      new THREE.Vector2(0.86, 0.15),
      new THREE.Vector2(0.76, 0.15),
      new THREE.Vector2(0.74, 0.08),
      new THREE.Vector2(0.56, 0.08),
      new THREE.Vector2(0.54, 0.15),
      new THREE.Vector2(0.50, 0.15),
      new THREE.Vector2(0.50, -0.15),
    ];
    const out = new THREE.LatheGeometry(outPts, 52);

    const inPts = [
      new THREE.Vector2(0.28, -0.18),
      new THREE.Vector2(0.50, -0.18),
      new THREE.Vector2(0.50, 0.18),
      new THREE.Vector2(0.42, 0.18),
      new THREE.Vector2(0.40, 0.22),
      new THREE.Vector2(0.28, 0.22),
      new THREE.Vector2(0.28, -0.18),
    ];
    const inn = new THREE.LatheGeometry(inPts, 44);

    const clPts = [
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.74, 0.0),
      new THREE.Vector2(0.74, 0.075),
      new THREE.Vector2(0.56, 0.075),
      new THREE.Vector2(0.56, 0.0),
    ];
    const clamp = new THREE.LatheGeometry(clPts, 48);

    return { outerRingGeo: out, innerHubGeo: inn, clampRingGeo: clamp };
  }, []);

  useEffect(() => {
    return () => {
      outerRingGeo.dispose();
      innerHubGeo.dispose();
      clampRingGeo.dispose();
    };
  }, [outerRingGeo, innerHubGeo, clampRingGeo]);

  return (
    <group name="product-rotor-ring" rotation={[0.45, 0, 0]}>
      <mesh geometry={outerRingGeo} material={mats.castMat} castShadow receiveShadow />
      <mesh geometry={innerHubGeo} material={mats.machinedMat} position={[0, -exp * 0.72, 0]} castShadow />
      <mesh geometry={clampRingGeo} material={mats.gearMat} position={[0, 0.10 + exp * 0.68, 0]} />

      {/* 12 Axial Clamping Studs & Nuts */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={i}
            material={mats.boltMat}
            position={[Math.cos(a) * 0.65, 0.16 + exp * 0.95, Math.sin(a) * 0.65]}
          >
            <cylinderGeometry args={[0.028, 0.028, 0.07, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Product #6: Magnet Frame
 * Heavy beveled octagonal/cylindrical electromagnetic yoke with cylindrical bore,
 * 4 machined curved pole-shoe seats, pole bolts, lifting lugs & end-bell spigots.
 */
function MagnetFramePart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.42;

  const { yokeGeo, endBellGeo } = useMemo(() => {
    const oct = new THREE.Shape();
    const rOuter = 0.78;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * rOuter;
      const y = Math.sin(a) * rOuter;
      if (i === 0) oct.moveTo(x, y);
      else oct.lineTo(x, y);
    }
    oct.closePath();

    const bore = new THREE.Path();
    bore.absarc(0, 0, 0.54, 0, Math.PI * 2, true);
    oct.holes.push(bore);

    const yoke = new THREE.ExtrudeGeometry(oct, {
      depth: 1.06,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    yoke.translate(0, 0, -0.53);
    yoke.rotateY(Math.PI / 2);

    // End-bell stepped machined spigot
    const ebPts = [
      new THREE.Vector2(0.50, 0.0),
      new THREE.Vector2(0.68, 0.0),
      new THREE.Vector2(0.68, 0.055),
      new THREE.Vector2(0.59, 0.075),
      new THREE.Vector2(0.59, 0.12),
      new THREE.Vector2(0.50, 0.12),
      new THREE.Vector2(0.50, 0.0),
    ];
    const eb = new THREE.LatheGeometry(ebPts, 40);
    eb.rotateZ(-Math.PI / 2);

    return { yokeGeo: yoke, endBellGeo: eb };
  }, []);

  useEffect(() => {
    return () => {
      yokeGeo.dispose();
      endBellGeo.dispose();
    };
  }, [yokeGeo, endBellGeo]);

  return (
    <group name="product-magnet-frame" rotation={[0.24, 0.34, 0]}>
      <mesh geometry={yokeGeo} material={mats.castMat} castShadow receiveShadow />

      {/* Top Cast Lifting Eye */}
      <mesh material={mats.castMat} position={[0, 0.78, 0]} castShadow>
        <torusGeometry args={[0.09, 0.032, 12, 24]} />
      </mesh>

      {/* Twin Lathe-Turned End-Bell Spigots */}
      <mesh geometry={endBellGeo} material={mats.machinedMat} position={[0.53 + exp, 0, 0]} />
      <mesh
        geometry={endBellGeo}
        material={mats.machinedMat}
        position={[-0.53 - exp, 0, 0]}
        rotation={[0, Math.PI, 0]}
      />

      {/* 4 Machined Pole-Shoe Pads & Heavy Pole Bolts */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const r = 0.64 + exp * 0.34;
        return (
          <group
            key={i}
            position={[0, Math.sin(a) * r, Math.cos(a) * r]}
            rotation={[a, 0, 0]}
          >
            <mesh material={mats.machinedMat} castShadow>
              <boxGeometry args={[0.62, 0.09, 0.28]} />
            </mesh>
            {[-0.18, 0.18].map((bx, j) => (
              <mesh key={j} material={mats.boltMat} position={[bx, 0.06, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 0.04, 6]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

/**
 * Product #7: Suspension Tube
 * Stepped lathe-turned tubular axle housing with ribbed saddle collars,
 * machined split U-clamp caps, heavy studs & split phosphor-bronze axle liners.
 */
function SuspensionTubePart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.38;

  const { tubeGeo, capGeo } = useMemo(() => {
    const tPts = [
      new THREE.Vector2(0.24, -0.78),
      new THREE.Vector2(0.38, -0.78),
      new THREE.Vector2(0.41, -0.74),
      new THREE.Vector2(0.41, -0.58),
      new THREE.Vector2(0.54, -0.56),
      new THREE.Vector2(0.54, -0.40),
      new THREE.Vector2(0.37, -0.37),
      new THREE.Vector2(0.37, 0.37),
      new THREE.Vector2(0.54, 0.40),
      new THREE.Vector2(0.54, 0.56),
      new THREE.Vector2(0.41, 0.58),
      new THREE.Vector2(0.41, 0.74),
      new THREE.Vector2(0.38, 0.78),
      new THREE.Vector2(0.24, 0.78),
      new THREE.Vector2(0.24, -0.78),
    ];
    const tube = new THREE.LatheGeometry(tPts, 44);
    tube.rotateZ(-Math.PI / 2);

    // Split saddle clamp U-cap
    const cShape = new THREE.Shape();
    cShape.moveTo(-0.34, 0);
    cShape.lineTo(0.34, 0);
    cShape.lineTo(0.34, -0.14);
    cShape.lineTo(0.24, -0.14);
    cShape.absarc(0, -0.02, 0.24, 0, Math.PI, true);
    cShape.lineTo(-0.34, -0.14);
    cShape.closePath();

    const cap = new THREE.ExtrudeGeometry(cShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    cap.translate(0, 0, -0.12);
    cap.rotateY(Math.PI / 2);

    return { tubeGeo: tube, capGeo: cap };
  }, []);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
      capGeo.dispose();
    };
  }, [tubeGeo, capGeo]);

  return (
    <group name="product-suspension-tube" rotation={[0.22, 0.32, 0]}>
      <mesh geometry={tubeGeo} material={mats.castMat} castShadow receiveShadow />

      {/* Twin Machined Split Saddle Clamps & Heavy Studs */}
      {[-0.48, 0.48].map((x, idx) => (
        <group key={idx} position={[x, -0.24 - exp * 0.58, 0]}>
          <mesh geometry={capGeo} material={mats.machinedMat} castShadow />
          {[-0.28, 0.28].map((zOff, j) => (
            <mesh key={j} material={mats.boltMat} position={[0, -0.16, zOff]}>
              <cylinderGeometry args={[0.032, 0.032, 0.14, 6]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Twin Split Phosphor-Bronze Axle Bearing Liner Sleeves */}
      {[-0.80 - exp, 0.80 + exp].map((x, idx) => (
        <mesh key={idx} material={mats.bronzeMat} rotation={[0, 0, Math.PI / 2]} position={[x, 0, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.18, 32, 1, true]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Product #8: Stator Frame
 * Sculpted extruded 16-fin radial cooling barrel with inner core bore,
 * heavy machined trunnion mounting feet, terminal junction box, lifting lugs & end-shield registers.
 */
function StatorFramePart({ exploded = 0, sectionCut = false }: PartProps) {
  const mats = useFoundryMaterials(sectionCut);
  const exp = exploded * 0.42;

  const { finnedBarrelGeo, endRegisterGeo } = useMemo(() => {
    const finCount = 16;
    const outer = new THREE.Shape();
    const rBase = 0.62;
    const rTip = 0.72;
    const step = (Math.PI * 2) / finCount;

    for (let i = 0; i < finCount; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.38;
      const a3 = a0 + step * 0.62;
      const a4 = a0 + step * 0.75;

      if (i === 0) outer.moveTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
      else outer.lineTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
      outer.lineTo(Math.cos(a1) * rBase, Math.sin(a1) * rBase);
      outer.lineTo(Math.cos(a2) * rTip, Math.sin(a2) * rTip);
      outer.lineTo(Math.cos(a3) * rTip, Math.sin(a3) * rTip);
      outer.lineTo(Math.cos(a4) * rBase, Math.sin(a4) * rBase);
    }
    outer.closePath();

    const coreBore = new THREE.Path();
    coreBore.absarc(0, 0, 0.48, 0, Math.PI * 2, true);
    outer.holes.push(coreBore);

    const barrel = new THREE.ExtrudeGeometry(outer, {
      depth: 1.18,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    barrel.translate(0, 0, -0.59);
    barrel.rotateY(Math.PI / 2);

    const regPts = [
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.62, 0.0),
      new THREE.Vector2(0.62, 0.055),
      new THREE.Vector2(0.55, 0.075),
      new THREE.Vector2(0.55, 0.12),
      new THREE.Vector2(0.46, 0.12),
      new THREE.Vector2(0.46, 0.0),
    ];
    const reg = new THREE.LatheGeometry(regPts, 44);
    reg.rotateZ(-Math.PI / 2);

    return { finnedBarrelGeo: barrel, endRegisterGeo: reg };
  }, []);

  useEffect(() => {
    return () => {
      finnedBarrelGeo.dispose();
      endRegisterGeo.dispose();
    };
  }, [finnedBarrelGeo, endRegisterGeo]);

  return (
    <group name="product-stator-frame" rotation={[0.24, 0.3, 0]}>
      <mesh geometry={finnedBarrelGeo} material={mats.castMat} castShadow receiveShadow />

      {/* Heavy Machined Trunnion Mounting Feet + Anchor Pads */}
      {[-0.48, 0.48].map((zPos, i) => (
        <group key={i} position={[0, -0.68, zPos]}>
          <mesh material={mats.castMat} position={[0, 0.06, 0]} castShadow>
            <boxGeometry args={[0.98, 0.12, 0.24]} />
          </mesh>
          <mesh material={mats.machinedMat} position={[0, -0.01, 0]}>
            <boxGeometry args={[1.04, 0.045, 0.28]} />
          </mesh>
          {[-0.38, 0.38].map((bx, j) => (
            <mesh key={j} material={mats.boltMat} position={[bx, 0.03, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.05, 6]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Side Terminal Junction Box & Gasketed Lid */}
      <group position={[0, 0.16, 0.72 + exp * 0.3]}>
        <mesh material={mats.castMat} castShadow>
          <boxGeometry args={[0.38, 0.34, 0.18]} />
        </mesh>
        <mesh material={mats.machinedMat} position={[0, 0, 0.10]}>
          <boxGeometry args={[0.40, 0.36, 0.035]} />
        </mesh>
        {[-0.14, 0.14].map((bx) =>
          [-0.12, 0.12].map((by) => (
            <mesh
              key={`${bx}-${by}`}
              material={mats.boltMat}
              position={[bx, by, 0.125]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.018, 0.018, 0.03, 6]} />
            </mesh>
          ))
        )}
      </group>

      {/* Twin Lifting Eye Lugs */}
      {[-0.38, 0.38].map((lx, i) => (
        <mesh key={i} material={mats.castMat} position={[lx, 0.74, 0]}>
          <torusGeometry args={[0.065, 0.022, 10, 20]} />
        </mesh>
      ))}

      {/* Lathe-Turned End-Shield Registers */}
      <mesh geometry={endRegisterGeo} material={mats.machinedMat} position={[0.59 + exp, 0, 0]} />
      <mesh
        geometry={endRegisterGeo}
        material={mats.machinedMat}
        position={[-0.59 - exp, 0, 0]}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
}

export function ProceduralProductMesh({
  slotKey,
  exploded = 0,
  sectionCut = false,
}: {
  slotKey: ModelSlotKey;
  exploded?: number;
  sectionCut?: boolean;
}) {
  switch (slotKey) {
    case "gear-case":
      return <GearCaseAssembly exploded={exploded} sectionCut={sectionCut} />;
    case "boss":
      return <BossPart exploded={exploded} sectionCut={sectionCut} />;
    case "oil-guard-ring-segment":
      return <OilGuardRingSegmentPart exploded={exploded} sectionCut={sectionCut} />;
    case "control-arm":
      return <ControlArmPart exploded={exploded} sectionCut={sectionCut} />;
    case "rotor-ring":
      return <RotorRingPart exploded={exploded} sectionCut={sectionCut} />;
    case "magnet-frame":
      return <MagnetFramePart exploded={exploded} sectionCut={sectionCut} />;
    case "suspension-tube":
      return <SuspensionTubePart exploded={exploded} sectionCut={sectionCut} />;
    case "stator-frame":
      return <StatorFramePart exploded={exploded} sectionCut={sectionCut} />;
    default:
      return <GearCaseAssembly exploded={exploded} sectionCut={sectionCut} />;
  }
}
