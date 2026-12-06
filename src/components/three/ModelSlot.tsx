"use client";

import React, { Component, Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { siteContent, type ModelSlotKey } from "@/content/siteContent";

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function LoadedGLB({
  url,
  scale = 1,
  overrideMaterial,
}: {
  url: string;
  scale?: number;
  overrideMaterial?: THREE.Material;
}) {
  const gltf = useGLTF(url);
  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    if (overrideMaterial) {
      clone.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).material = overrideMaterial;
        }
      });
    }
    return clone;
  }, [gltf.scene, overrideMaterial]);

  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).geometry?.dispose();
        }
      });
    };
  }, [clonedScene]);

  return <primitive object={clonedScene} scale={scale} />;
}

/**
 * Replaceable GLB slot wrapper.
 * Checks siteContent.modelSlots[slotKey].glbUrl; if null/unset or unavailable,
 * renders the precision procedural Three.js fallback seamlessly.
 */
export function ModelSlot({
  slotKey,
  overrideMaterial,
  fallback,
}: {
  slotKey: ModelSlotKey;
  overrideMaterial?: THREE.Material;
  fallback: React.ReactNode;
}) {
  const slot = siteContent.modelSlots[slotKey];

  if (!slot.glbUrl) {
    return <>{fallback}</>;
  }

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGLB
          url={slot.glbUrl}
          scale={slot.scale ?? 1}
          overrideMaterial={overrideMaterial}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}
