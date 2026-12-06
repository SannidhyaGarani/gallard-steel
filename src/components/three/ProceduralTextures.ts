import * as THREE from "three";

/**
 * Deterministic PRNG for procedural industrial surface textures (zero network requests).
 */
function createSeededRandom(initialSeed: number) {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/**
 * Tileable sand-mould grain texture for Cope & Drag sand flasks.
 */
export function createSandGrainTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const rand = createSeededRandom(1337);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const fine = rand();
      const wave =
        Math.sin((x / size) * Math.PI * 12) * Math.cos((y / size) * Math.PI * 12) * 0.5 + 0.5;
      const val = Math.floor((fine * 0.78 + wave * 0.22) * 255);
      const idx = i * 4;
      data[idx] = val;
      data[idx + 1] = Math.floor(val * 0.94);
      data[idx + 2] = Math.floor(val * 0.86);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tileable sand-cast iron micro-pitting bump & roughness texture.
 */
export function createCastIronTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const rand = createSeededRandom(4209);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const grain = rand();
      const pit = grain < 0.08 ? 0.2 : grain;
      const cluster =
        Math.sin((x / size) * Math.PI * 16 + grain * 0.8) *
          Math.cos((y / size) * Math.PI * 16) *
          0.5 +
        0.5;
      const val = Math.floor((pit * 0.72 + cluster * 0.28) * 255);
      const idx = i * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tileable CNC brushed / lathe-turned toolmark texture for machined faces.
 */
export function createMachinedSteelTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const rand = createSeededRandom(9012);

  for (let y = 0; y < size; y++) {
    const rowJitter = rand() * 0.35;
    const groove = Math.sin((y / size) * Math.PI * 64) * 0.5 + 0.5;
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const micro = rand() * 0.15;
      const val = Math.floor(Math.min(1, groove * 0.55 + rowJitter + micro) * 255);
      const idx = i * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.needsUpdate = true;
  return tex;
}
