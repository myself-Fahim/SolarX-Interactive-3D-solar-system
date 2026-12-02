/**
 * CG CONCEPT: Multi-Texturing (Day/Night Blend) & Specular Mapping
 * PRD: CG-06
 * FORMULA:
 *   dayFactor = smoothstep(-0.15, 0.25, N·L)
 *   color = mix(nightColor, dayColor · (ambient + diffuse), dayFactor) + specMask · spec
 * EXPLANATION:
 *   This custom Earth shader samples three textures at the same UV coordinate:
 *   the daytime surface, the nighttime city lights, and a specular mask where
 *   oceans are white (1.0) and continents are dark (0.0). The dot product N·L
 *   smoothly blends day into night across the terminator line, while the mask
 *   restricts sun glint to the oceans.
 */

export const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    // Transform vertex position and normal into world space
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecularMap;
  uniform vec3 uLightPos;
  uniform float uShininess;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    // Re-normalize interpolated normal, light direction, view direction, reflection
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 R = reflect(-L, N);

    // Sample day, night city-lights, and ocean specular mask textures
    vec3 dayTex = texture2D(uDayMap, vUv).rgb;
    vec3 nightTex = texture2D(uNightMap, vUv).rgb;
    float specMask = texture2D(uSpecularMap, vUv).r;

    // Smoothly blend between night and day across the terminator (N·L)
    float nDotL = dot(N, L);
    float dayFactor = smoothstep(-0.15, 0.25, nDotL);
    // Diffuse lighting on the sunlit side
    vec3 dayLit = dayTex * (0.12 + 0.95 * max(nDotL, 0.0));
    // Boost city lights slightly on the dark side
    vec3 nightLit = nightTex * 1.35;

    // Specular highlight masked by ocean specular map: k_s * specMask * max(R·V, 0)^n
    float spec = pow(max(dot(R, V), 0.0), uShininess) * specMask * max(nDotL, 0.0);
    vec3 finalColor = mix(nightLit, dayLit, dayFactor) + vec3(0.55 * spec);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;
