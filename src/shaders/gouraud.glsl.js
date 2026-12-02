/**
 * CG CONCEPT: Gouraud Shading (Per-Vertex Lighting & Color Interpolation)
 * PRD: CG-05
 * FORMULA: I_vertex = k_a·I_a + k_d·max(N·L, 0)·I_L + k_s·max(R·V, 0)^n·I_L
 * EXPLANATION:
 *   Gouraud shading evaluates the Phong lighting equation once per vertex in
 *   the vertex shader and lets the GPU rasterizer linearly interpolate the
 *   resulting illumination across the triangle. Because highlights smaller than
 *   a triangle fall between vertices, Gouraud misses tight specular spots.
 */

export const gouraudVertexShader = /* glsl */ `
  uniform vec3 uLightPos;
  uniform float uShininess;

  varying vec2 vUv;
  varying vec3 vLightIntensity;

  void main() {
    vUv = uv;
    // Transform vertex position to world space
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    // Transform vertex normal to world space using the normal matrix
    vec3 N = normalize(mat3(modelMatrix) * normal);
    // Light direction from vertex to Sun
    vec3 L = normalize(uLightPos - worldPos.xyz);
    // View direction from vertex to camera
    vec3 V = normalize(cameraPosition - worldPos.xyz);
    // Reflection vector of incoming light (-L) around normal N
    vec3 R = reflect(-L, N);

    // Ambient term: k_a * I_a
    float ambient = 0.14;
    // Diffuse term: k_d * max(N·L, 0)
    float diffuse = max(dot(N, L), 0.0);
    // Specular term: k_s * max(R·V, 0)^n (computed per vertex)
    float specular = 0.35 * pow(max(dot(R, V), 0.0), uShininess);

    // Pass total per-vertex light intensity to the fragment shader
    vLightIntensity = vec3(ambient + diffuse) + vec3(specular);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const gouraudFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform bool uHasMap;

  varying vec2 vUv;
  varying vec3 vLightIntensity;

  void main() {
    // Sample base surface color and multiply by interpolated vertex lighting
    vec3 albedo = uHasMap ? texture2D(uMap, vUv).rgb : uColor;
    gl_FragColor = vec4(albedo * vLightIntensity, 1.0);
  }
`;
