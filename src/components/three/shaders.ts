import * as THREE from "three";

export const MOLTEN_SOLIDIFICATION_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalDir = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const MOLTEN_SOLIDIFICATION_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uMoltenMix;       // 0 = solid metal, 1 = active molten pour
  uniform float uSolidification;  // 0 = fully liquid, 1 = cooled crust
  uniform float uPourFill;        // 0..1 bottom-to-top cavity fill
  uniform float uMachinedMix;     // 0 = rough sand cast, 1 = CNC machined faces
  uniform float uIsMachinedFace;  // 0 = stays sand-cast body, 1 = becomes bright machined steel
  uniform float uScanProgress;    // -1.5 to 1.5 sweep along X
  uniform float uScanActive;      // 0..1 intensity of scan line
  uniform float uOpacity;

  varying vec3 vWorldPos;
  varying vec3 vNormalDir;
  varying vec3 vLocalPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3d(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3d(p);
      p = p * 2.07 + vec3(1.7, 9.2, 3.4);
      a *= 0.5;
    }
    return v;
  }

  vec3 blackbodyColor(float temp) {
    vec3 coldCrust = vec3(0.065, 0.07, 0.08);
    vec3 darkRed = vec3(0.52, 0.055, 0.01);
    vec3 moltenOrange = vec3(0.99, 0.38, 0.055);
    vec3 whiteHot = vec3(1.0, 0.93, 0.72);

    vec3 c = mix(coldCrust, darkRed, smoothstep(0.04, 0.28, temp));
    c = mix(c, moltenOrange, smoothstep(0.28, 0.65, temp));
    c = mix(c, whiteHot, smoothstep(0.65, 0.98, temp));
    return c;
  }

  void main() {
    vec3 baseN = normalize(vNormalDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Progressive CNC machining front follows the scan/machining reveal cleanly
    float localMachine = uMachinedMix * mix(0.12, 1.0, uIsMachinedFace);

    // Procedural sand-cast grain vs concentric lathe-turned CNC toolmarks
    float castGrain = fbm(vLocalPos * 36.0);
    float castPits = fbm(vLocalPos * 92.0);
    float radialDist = length(vLocalPos.xy - vec2(-0.38, -0.02));
    float latheRings = sin(radialDist * 280.0 + vLocalPos.z * 85.0) * 0.5 + 0.5;

    // Screen-space derivative normal perturbation for tangible surface micro-relief
    float heightSample = mix(castGrain * 0.65 + castPits * 0.35, latheRings * 0.22, localMachine);
    vec3 dpdx = dFdx(vWorldPos);
    vec3 dpdy = dFdy(vWorldPos);
    float dhdx = dFdx(heightSample);
    float dhdy = dFdy(heightSample);
    vec3 surfGrad = normalize(cross(dpdy, baseN) * dhdx + cross(baseN, dpdx) * dhdy + 0.0001);
    float bumpStrength = mix(0.28, 0.055, localMachine);
    vec3 N = normalize(baseN - surfGrad * bumpStrength);

    float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.7);

    // Anisotropic-inspired studio key, rim & floor bounce lighting
    vec3 keyDir = normalize(vec3(0.62, 0.88, 0.45));
    vec3 rimDir = normalize(vec3(-0.78, 0.44, -0.55));
    vec3 underDir = normalize(vec3(0.1, -0.85, 0.35));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float rimDiff = max(dot(N, rimDir), 0.0);
    float underDiff = max(dot(N, underDir), 0.0);

    vec3 H = normalize(keyDir + V);
    vec3 H2 = normalize(rimDir + V);
    float specPower = mix(18.0, 84.0, localMachine);
    float spec = pow(max(dot(N, H), 0.0), specPower) * mix(0.22, 0.82, localMachine);
    float rimSpec = pow(max(dot(N, H2), 0.0), specPower * 0.55) * mix(0.14, 0.52, localMachine);

    // Cast gunmetal iron vs precision machined steel albedo
    vec3 roughIron = vec3(0.105, 0.118, 0.140) * (0.76 + 0.42 * castGrain);
    vec3 machinedSteel = vec3(0.60, 0.65, 0.72) * (0.90 + 0.10 * latheRings);
    vec3 baseMetal = mix(roughIron, machinedSteel, localMachine);

    // Oiled-steel environmental horizon reflection
    vec3 R = reflect(-V, N);
    float envSky = smoothstep(-0.25, 0.78, R.y);
    vec3 envColor = mix(vec3(0.05, 0.06, 0.075), vec3(0.32, 0.37, 0.45), envSky);

    vec3 litMetal =
      baseMetal * (0.14 + 0.80 * keyDiff + 0.34 * rimDiff + 0.14 * underDiff) +
      envColor * mix(0.14, 0.48, localMachine) * (0.35 + 0.65 * fresnel) +
      vec3(0.88, 0.91, 0.96) * (spec + rimSpec) +
      vec3(0.40, 0.46, 0.54) * fresnel * mix(0.28, 0.72, localMachine);

    // Molten convection + bottom-to-top pour fill front + solidification veins
    float flow = fbm(vLocalPos * 5.0 + vec3(0.0, -uTime * 0.65, uTime * 0.25));
    float crustNoise = fbm(vLocalPos * 9.5 + vec3(2.1, 0.0, 1.3));
    float fillLine = mix(-0.85, 0.85, clamp(uPourFill, 0.0, 1.0));
    float fillMask = 1.0 - smoothstep(fillLine - 0.16, fillLine + 0.10, vLocalPos.y + (flow - 0.5) * 0.18);

    float heightCooling = clamp((vLocalPos.y + 0.85) * 0.50, 0.0, 1.0);
    float tempField = clamp(
      (1.0 - uSolidification * 0.90) * (0.70 + 0.42 * flow) - heightCooling * 0.15 + (crustNoise - 0.5) * 0.26,
      0.0,
      1.0
    );

    vec3 moltenEmission = blackbodyColor(tempField) * (1.42 + 0.78 * tempField);
    float crackGlow = smoothstep(0.38, 0.64, flow) * (1.0 - uSolidification * 0.82);
    moltenEmission += vec3(1.0, 0.45, 0.08) * crackGlow * 0.90;

    float activeMolten = uMoltenMix * fillMask;
    vec3 finalColor = mix(litMetal, moltenEmission, activeMolten);
    finalColor += vec3(0.98, 0.38, 0.08) * fresnel * activeMolten * 0.58;

    // Metrology inspection scan line sweep (State 6)
    if (uScanActive > 0.01) {
      float distToPlane = abs(vLocalPos.x - uScanProgress);
      float beam = exp(-distToPlane * 38.0);
      float trailingGrid = exp(-max(0.0, uScanProgress - vLocalPos.x) * 3.6) *
        step(vLocalPos.x, uScanProgress);
      float gridPattern = step(0.92, fract(vLocalPos.y * 16.0)) + step(0.92, fract(vLocalPos.z * 16.0));
      vec3 scanColor = vec3(0.96, 0.98, 1.0) * beam * 1.55 +
                       vec3(0.95, 0.40, 0.10) * beam * 0.90 +
                       vec3(0.55, 0.76, 0.92) * trailingGrid * clamp(gridPattern, 0.0, 1.0) * 0.38;
      finalColor += scanColor * uScanActive;
    }

    gl_FragColor = vec4(finalColor, uOpacity);
  }
`;

export const MOLTEN_STREAM_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float ripple = sin(pos.y * 14.0 + uTime * 16.0) * 0.006;
    pos.x += ripple;
    pos.z += cos(pos.y * 12.0 + uTime * 14.0) * 0.006;
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalDir = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const MOLTEN_STREAM_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormalDir);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float core = clamp(abs(dot(N, V)), 0.0, 1.0);
    float streak = sin(vUv.y * 28.0 + uTime * 20.0) * 0.5 + 0.5;
    float streak2 = cos(vUv.y * 46.0 - uTime * 15.0 + vUv.x * 12.0) * 0.5 + 0.5;
    float heat = clamp(0.45 + core * 0.55 + (streak * streak2) * 0.35, 0.0, 1.0);

    vec3 edgeCol = vec3(0.92, 0.28, 0.03);
    vec3 midCol = vec3(1.0, 0.58, 0.14);
    vec3 coreCol = vec3(1.0, 0.95, 0.78);

    vec3 col = mix(edgeCol, midCol, smoothstep(0.2, 0.65, heat));
    col = mix(col, coreCol, smoothstep(0.65, 1.0, heat));
    gl_FragColor = vec4(col * 1.45, uIntensity);
  }
`;

export const SPARKS_VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uIntensity;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float cycle = fract(aSeed + uTime * (0.42 + aSeed * 0.55));
    pos.y += cycle * 2.35;
    pos.x += sin(uTime * 2.8 + aSeed * 18.0) * 0.18 * cycle;
    pos.z += cos(uTime * 2.3 + aSeed * 14.0) * 0.18 * cycle;

    vAlpha = uIntensity * sin(cycle * 3.14159) * (1.0 - cycle * 0.3);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((18.0 / -mvPosition.z) * (0.65 + aSeed * 0.9), 1.5, 6.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const SPARKS_FRAGMENT = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 1.8);
    vec3 col = mix(vec3(0.96, 0.38, 0.08), vec3(1.0, 0.92, 0.68), glow);
    gl_FragColor = vec4(col, vAlpha * glow);
  }
`;

export const HEAT_HAZE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const HEAT_HAZE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p);
    float wave = sin(vUv.y * 28.0 - uTime * 7.5 + sin(vUv.x * 16.0 + uTime * 3.0)) * 0.5 + 0.5;
    float radialFade = smoothstep(0.52, 0.08, r);
    float alpha = radialFade * wave * 0.18 * uIntensity;
    vec3 col = mix(vec3(0.92, 0.36, 0.08), vec3(1.0, 0.72, 0.35), wave);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createMoltenSolidificationMaterial(isMachinedFace = 0) {
  return new THREE.ShaderMaterial({
    vertexShader: MOLTEN_SOLIDIFICATION_VERTEX,
    fragmentShader: MOLTEN_SOLIDIFICATION_FRAGMENT,
    transparent: true,
    extensions: {
      derivatives: true,
    } as THREE.ShaderMaterialParameters["extensions"],
    uniforms: {
      uTime: { value: 0 },
      uMoltenMix: { value: 0 },
      uSolidification: { value: 0 },
      uPourFill: { value: 1 },
      uMachinedMix: { value: 0 },
      uIsMachinedFace: { value: isMachinedFace },
      uScanProgress: { value: -1.6 },
      uScanActive: { value: 0 },
      uOpacity: { value: 1 },
    },
  });
}
