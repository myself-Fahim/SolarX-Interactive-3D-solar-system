/**
 * CG CONCEPT: Phong Shading (Per-Pixel Normal Interpolation & Reflection Model)
 * PRD: CG-05
 * FORMULA: I = k_a·I_a + k_d·max(N·L, 0)·I_L + k_s·max(R·V, 0)^n·I_L
 * EXPLANATION:
 *   Phong shading interpolates the surface normal across each triangle and
 *   evaluates the ambient, diffuse, and specular terms at every fragment.
 *   Re-normalizing N in the fragment shader produces smooth shading and crisp,
 *   accurate specular highlights even on coarse meshes.
 */

export const phongVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    // Transform vertex position and normal into world space for per-pixel lighting
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const phongFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform bool uHasMap;
  uniform vec3 uLightPos;
  uniform float uShininess;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    // Base surface color from texture or fallback color
    vec3 albedo = uHasMap ? texture2D(uMap, vUv).rgb : uColor;
    // Re-normalize interpolated normal per pixel
    vec3 N = normalize(vWorldNormal);
    // Light direction from pixel to Sun
    vec3 L = normalize(uLightPos - vWorldPos);
    // View direction from pixel to camera
    vec3 V = normalize(cameraPosition - vWorldPos);
    // Reflection vector of incoming light (-L) around normal N
    vec3 R = reflect(-L, N);

    // Ambient term: k_a * I_a
    vec3 ambient = 0.14 * albedo;
    // Diffuse term: k_d * max(N·L, 0) * I_L
    float diff = max(dot(N, L), 0.0);
    vec3 diffuse = diff * albedo;
    // Specular term: k_s * max(R·V, 0)^n * I_L
    float spec = pow(max(dot(R, V), 0.0), uShininess);
    vec3 specular = 0.35 * spec * vec3(1.0);

    gl_FragColor = vec4(ambient + diffuse + specular, 1.0);
  }
`;
