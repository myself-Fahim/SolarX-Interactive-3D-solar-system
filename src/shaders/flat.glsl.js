/**
 * CG CONCEPT: Flat Shading (Per-Face Normal via Screen-Space Derivatives)
 * PRD: CG-05
 * FORMULA:
 *   N_face = normalize(cross(dFdx(P_world), dFdy(P_world)))
 *   I = k_a·I_a + k_d·max(N·L, 0)·I_L + k_s·max(R·V, 0)^n·I_L
 * EXPLANATION:
 *   Flat shading assigns one constant normal to every pixel of a triangle,
 *   making the polygon facets clearly visible. Instead of duplicating vertices,
 *   the fragment shader computes the triangle's face normal from screen-space
 *   derivatives dFdx and dFdy of the world position.
 */

export const flatVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    // Transform vertex position into world space for derivative normal calculation
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const flatFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform bool uHasMap;
  uniform vec3 uLightPos;
  uniform float uShininess;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    // Base surface color from texture or fallback color
    vec3 albedo = uHasMap ? texture2D(uMap, vUv).rgb : uColor;
    // Compute one flat face normal per triangle using screen-space derivatives
    vec3 N = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
    // Light direction from fragment to Sun at uLightPos
    vec3 L = normalize(uLightPos - vWorldPos);
    // View direction from fragment to camera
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
    vec3 specular = 0.25 * spec * vec3(1.0);

    gl_FragColor = vec4(ambient + diffuse + specular, 1.0);
  }
`;
