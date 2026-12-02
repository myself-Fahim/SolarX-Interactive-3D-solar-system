/**
 * CG CONCEPT: Fresnel Rim Glow & Additive Alpha Blending
 * PRD: CG-07
 * FORMULA: glow = pow(1 − max(N·V, 0), p)
 * EXPLANATION:
 *   The Fresnel effect makes a surface glow along its grazing edges where the
 *   view vector V is nearly perpendicular to the surface normal N (so N·V ≈ 0).
 *   Rendered on a slightly larger transparent sphere around Earth with additive
 *   blending, it creates a realistic blue atmospheric halo.
 */

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    // Transform vertex position and normal into world space
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uGlowColor;
  uniform vec3 uLightPos;
  uniform float uPower;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    // Surface normal N, view direction V, and light direction L
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightPos - vWorldPos);

    // Fresnel term: stronger near the limb where N·V approaches 0
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), uPower);
    // Fade glow on the night side so the sunlit rim shines brighter
    float sunSide = smoothstep(-0.35, 0.4, dot(N, L));
    float alpha = fresnel * (0.25 + 0.75 * sunSide) * 0.85;

    gl_FragColor = vec4(uGlowColor, alpha);
  }
`;
