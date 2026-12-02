# SolarX — Computer Graphics Viva Guide (`CG-01` to `CG-10`)

This guide maps every Computer Graphics requirement in `PRD.md` to the exact file, formula, code excerpt, live demo steps, and likely viva questions.

---

## CG-01: Geometric Modeling & Instancing

**What it is:**  
Every planet, moon, and the Sun is modeled as a polygon sphere mesh made of latitude and longitude segments. Saturn's rings use a `RingGeometry` with custom radial UVs, orbit paths use discretized line loops, and the 1,500-rock asteroid belt uses GPU instancing (`InstancedMesh`) so all rocks render in a single draw call.

**Formulas:**  
- Ring radial UV: `u = (r − r_inner) / (r_outer − r_inner),  v = 0.5` where `r = √(x² + y²)`
- Instance transform: `M_instance = T(x, y, z) · R(rx, ry, 0) · S(s)`

**Where it is implemented:**  
- `src/components/three/Planet.jsx` (`<sphereGeometry args={[planet.displayRadius, 32, 32]} />`)
- `src/components/three/Rings.jsx` (radial UV loop in `useMemo`)
- `src/components/three/AsteroidBelt.jsx` (`updateMatrices` + `<instancedMesh>`)

**Code excerpt (`src/components/three/Rings.jsx`):**
```js
for (let i = 0; i < pos.count; i += 1) {
  vertex.fromBufferAttribute(pos, i);
  const radius = Math.sqrt(vertex.x * vertex.x + vertex.y * vertex.y);
  const u = (radius - innerRadius) / (outerRadius - innerRadius);
  uv.setXY(i, u, 0.5);
}
```

**How to demo it live:**  
1. Switch **Render Mode** to **Wireframe** in the left panel to show the triangle meshes of spheres and rings.
2. Select **Saturn** to inspect the custom-UV ring bands.
3. Toggle **Asteroid Belt** on and off to show the 1,500 instanced rocks.

**Likely viva questions:**  
1. *Why do we recompute UVs on `RingGeometry`?*  
   By default Three.js assigns planar `(x, y)` UVs, which stretches a 1D ring texture across the disc instead of wrapping it radially from inner to outer edge.
2. *Why is `InstancedMesh` faster than 1,500 `<mesh>` components?*  
   The CPU sends the geometry and material once and uploads an array of 1,500 `4×4` matrices, reducing 1,500 draw calls to 1 draw call.

---

## CG-02: Hierarchical Transformations (Scene Graph)

**What it is:**  
Objects are nested in a parent-child tree: `OrbitPivot (revolution) → TiltGroup (axial tilt) → SpinMesh (axial spin)`, with `MoonPivot → Moon` also inside `OrbitPivot`. Each level applies one simple transformation, and the GPU multiplies their `4×4` matrices down the hierarchy.

**Formula:**  
`M_world = M_orbit · M_tilt · M_spin`

**Where it is implemented:**  
- `src/components/three/Planet.jsx` (`orbitPivotRef`, `tilt-group`, `spinMeshRef`)
- `src/components/three/Moon.jsx` (`moonPivotRef`)

**Code excerpt (`src/components/three/Planet.jsx`):**
```jsx
<group ref={orbitPivotRef} name={`orbit-pivot-${planet.id}`}>
  <group rotation={[0, 0, axialTiltRad]} name={`tilt-group-${planet.id}`}>
    <mesh ref={spinMeshRef} name={`spin-mesh-${planet.id}`}>
      ...
    </mesh>
  </group>
  {planet.moons.map((moon) => (
    <Moon key={moon.id} moon={moon} parentId={planet.id} />
  ))}
</group>
```

**How to demo it live:**  
1. Select **Jupiter** or **Earth** and watch the moons orbit around the moving planet.
2. Select **Uranus** (97.8° tilt) or **Saturn** (26.7° tilt) to show the fixed `TiltGroup` rotation.

**Likely viva questions:**  
1. *Why do moons automatically follow their planet without adding the planet's coordinates in `Moon.jsx`?*  
   Because `MoonPivot` is a child of `OrbitPivot`, so Three.js multiplies `M_planet_orbit` by `M_moon_local` automatically.
2. *Does matrix multiplication order matter?*  
   Yes: translating then rotating orbits around the origin, whereas rotating then translating spins in place.

---

## CG-03: Orbits and Animation (Parametric Math & Δt)

**What it is:**  
Each planet moves along an ellipse with the Sun at one focus, not the center. Animation runs inside `useFrame` using frame time `delta` (`Δt`) and mutates Three.js refs directly so React never re-renders at 60 FPS.

**Formulas:**  
- `θ = θ₀ + ω · t`, where `ω = 2π / orbitalPeriod`
- `x(θ) = a · cos(θ) − c`, `z(θ) = b · sin(θ)`, where `c = a · e` and `b = a · √(1 − e²)`
- `rotation.y += spinSpeed · speed · Δt`

**Where it is implemented:**  
- `src/lib/orbit.js` (`computeOrbitAngle`, `computeEllipsePosition`, `buildOrbitPoints`)
- `src/components/three/Planet.jsx` (`useFrame`)
- `src/components/three/Scene.jsx` (`SimulationClockAndDebug`)

**Code excerpt (`src/lib/orbit.js`):**
```js
export function computeEllipsePosition(semiMajorAxis, eccentricity, orbitAngle) {
  const focalOffset = semiMajorAxis * eccentricity;
  const semiMinorAxis = semiMajorAxis * Math.sqrt(1 - eccentricity * eccentricity);
  const x = semiMajorAxis * Math.cos(orbitAngle) - focalOffset;
  const z = semiMinorAxis * Math.sin(orbitAngle);
  return [x, 0, z];
}
```

**How to demo it live:**  
1. Select **Mercury** (highest eccentricity `0.205`) and switch to **Ortho Top** to see the Sun sitting off-center at the ellipse focus.
2. Use the bottom bar to test **Pause**, **Reset**, and **0.5× – 10×** speed.

**Likely viva questions:**  
1. *Why do we multiply by `delta` (`Δt`)?*  
   Multiplying by elapsed frame time makes angular speed independent of monitor refresh rate (60 Hz vs 144 Hz).
2. *Why mutate refs in `useFrame` instead of calling `setState`?*  
   Calling React `setState` 60 times per second would re-render the component tree every frame and drop FPS.

---

## CG-04: Projection and Camera Interpolation

**What it is:**  
The app defaults to a **Perspective** camera (with foreshortening) and lets the user toggle to an **Orthographic Top View** (parallel projection, no depth distortion). Clicking any planet triggers a smooth camera fly-to using hand-written linear interpolation (`lerp`) and cubic `easeInOut`.

**Formulas:**  
- `P(u) = (1 − u) · P_start + u · P_end`
- `easeInOut(t) = 4t³` (for `t < 0.5`), `1 − (−2t + 2)³ / 2` (for `t ≥ 0.5`)

**Where it is implemented:**  
- `src/lib/interpolate.js` (`easeInOut`, `lerp`, `lerpVector3`)
- `src/components/three/CameraRig.jsx` (`PerspectiveCamera`, `OrthographicCamera`, `useFrame`)

**Code excerpt (`src/lib/interpolate.js`):**
```js
export function easeInOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
export function lerp(start, end, t) {
  return (1 - t) * start + t * end;
}
```

**How to demo it live:**  
1. Click **Saturn** in the left panel or 3D scene to watch the smooth eased fly-to.
2. Click **Ortho Top** in the left panel to switch to parallel Top View, then back to **Perspective**.

**Likely viva questions:**  
1. *What is the difference between perspective and orthographic projection?*  
   Perspective uses a frustum where distant objects appear smaller (`1/z` divide); orthographic uses parallel rays so sizes stay constant regardless of depth.
2. *Why apply `easeInOut` before `lerp`?*  
   Plain linear `t` starts and stops abruptly; `easeInOut` gives zero velocity at `t = 0` and `t = 1`.

---

## CG-05: Lighting and Shading Models (Custom GLSL)

**What it is:**  
The Sun acts as a point light at `(0, 0, 0)`. We implement the Phong reflection model in three custom GLSL shaders selectable from the UI: **Flat** (one face normal per triangle via `dFdx`/`dFdy`), **Gouraud** (lighting per vertex), and **Phong** (lighting per pixel).

**Formula:**  
`I = k_a · I_a + k_d · max(N · L, 0) · I_L + k_s · max(R · V, 0)^n · I_L`

**Where it is implemented:**  
- `src/shaders/flat.glsl.js`
- `src/shaders/gouraud.glsl.js`
- `src/shaders/phong.glsl.js`
- `src/components/three/PlanetMaterial.jsx`

**Code excerpt (`src/shaders/phong.glsl.js`):**
```glsl
vec3 ambient = 0.14 * albedo;
float diff = max(dot(N, L), 0.0);
vec3 diffuse = diff * albedo;
float spec = pow(max(dot(R, V), 0.0), uShininess);
vec3 specular = 0.35 * spec * vec3(1.0);
gl_FragColor = vec4(ambient + diffuse + specular, 1.0);
```

**How to demo it live:**  
1. Focus on **Mars** or **Earth** (with **Space** to pause near the sunlit side).
2. Switch **Shading Model** between **Phong**, **Gouraud**, and **Flat** and observe the facets in Flat and the sharper specular highlight in Phong vs Gouraud.

**Likely viva questions:**  
1. *Why does Gouraud miss small specular highlights that Phong shows?*  
   Gouraud only evaluates `max(R·V, 0)^n` at triangle vertices and interpolates linearly; a tight highlight inside a triangle is missed.
2. *How does Flat shading compute one normal per triangle without duplicating vertices?*  
   In the fragment shader, `cross(dFdx(vWorldPos), dFdy(vWorldPos))` takes screen-space derivatives of position across adjacent pixels of the same triangle.

---

## CG-06: Texture Mapping & Multi-Texturing

**What it is:**  
All planets and the Sun use UV-mapped color textures. Earth's custom shader combines three textures (day map, nighttime city lights, and an ocean specular mask) using `dot(N, L)`. The Moon uses a bump map for crater relief, and Saturn's rings use an alpha-channel texture.

**Formula:**  
`dayFactor = smoothstep(-0.15, 0.25, dot(N, L))`  
`color = mix(nightLit, dayLit, dayFactor) + specular * specMask`

**Where it is implemented:**  
- `src/shaders/earth.glsl.js`
- `src/components/three/Moon.jsx` (`bumpMap={colorMap}`)
- `src/components/three/Rings.jsx` (`transparent` alpha ring map)

**Code excerpt (`src/shaders/earth.glsl.js`):**
```glsl
float nDotL = dot(N, L);
float dayFactor = smoothstep(-0.15, 0.25, nDotL);
float spec = pow(max(dot(R, V), 0.0), uShininess) * specMask * max(nDotL, 0.0);
vec3 finalColor = mix(nightLit, dayLit, dayFactor) + vec3(0.55 * spec);
```

**How to demo it live:**  
1. Focus on **Earth** in **Realistic + Phong** mode and orbit around to the night side to see glowing city lights, then back to the day side to see specular sun glint on the oceans.
2. Look closely at Earth's **Moon** to see crater relief from the bump map.

**Likely viva questions:**  
1. *How does the specular map make oceans shiny and land matte?*  
   The specular mask texture stores `1.0` on oceans and `0.0` on continents; multiplying the specular term by `specMask` zeroes out glare on land.
2. *What is the difference between a bump map and a normal map?*  
   A bump map stores grayscale height values used to perturb the normal, whereas a normal map stores full `(x, y, z)` tangent-space normal vectors in RGB.

---

## CG-07: Visual Effects & Rendering

**What it is:**  
We render a 2,400-star background using `Points`, a blue atmospheric rim around Earth using the **Fresnel effect** with additive blending, a **Bloom** post-processing pass on the Sun, and a **Wireframe** mode.

**Formula:**  
`fresnel = pow(1.0 − max(dot(N, V), 0.0), p)`

**Where it is implemented:**  
- `src/components/three/Starfield.jsx`
- `src/shaders/atmosphere.glsl.js`
- `src/components/three/Effects.jsx` (`EffectComposer` + `Bloom`)

**Code excerpt (`src/shaders/atmosphere.glsl.js`):**
```glsl
float fresnel = pow(1.0 - max(dot(N, V), 0.0), uPower);
float sunSide = smoothstep(-0.35, 0.4, dot(N, L));
float alpha = fresnel * (0.25 + 0.75 * sunSide) * 0.85;
gl_FragColor = vec4(uGlowColor, alpha);
```

**How to demo it live:**  
1. Look at the Sun to see the soft Bloom halo, and look at Earth's edge for the blue Fresnel rim.
2. Toggle **Render Mode → Wireframe** to inspect the underlying polygon triangles.

**Likely viva questions:**  
1. *Why does the Fresnel formula glow only at the edges of the sphere?*  
   At the center facing the camera, `N·V ≈ 1`, so `1 − N·V ≈ 0`. At the limb, `N` is perpendicular to `V`, so `N·V ≈ 0` and `(1 − 0)^p = 1`.
2. *How does Bloom work in post-processing?*  
   The scene renders to an off-screen texture, pixels brighter than `luminanceThreshold` are extracted, blurred, and added back onto the final frame.

---

## CG-08: Shadows (Eclipse Mode)

**What it is:**  
The Sun's `pointLight` casts a shadow map (`2048×2048`). In **Eclipse Demo** mode, the simulation aligns the Sun, Moon, and Earth along the `+X` axis so the Moon casts a visible shadow onto Earth's sunlit hemisphere.

**Formula:**  
Depth comparison in light space: `inShadow = (z_fragment > z_shadowMap + bias)`

**Where it is implemented:**  
- `src/components/three/Sun.jsx` (`castShadow`, `shadow-mapSize`)
- `src/components/three/Moon.jsx` (`moonPivotRef.current.rotation.y = Math.PI` in `eclipseMode`)
- `src/components/three/PlanetMaterial.jsx` (switches Earth to `meshStandardMaterial` with `receiveShadow` during `eclipseMode`)

**Code excerpt (`src/components/three/Moon.jsx`):**
```js
if (eclipseMode && parentId === 'earth' && moon.id === 'moon') {
  moonPivotRef.current.rotation.y = Math.PI;
  return;
}
```

**How to demo it live:**  
1. Click **Eclipse Demo** in the top bar.
2. The camera flies to Earth's sunlit side and you can see the Moon's dark circular shadow on Earth. Click **Exit Eclipse** when done.

**Likely viva questions:**  
1. *How does shadow mapping work?*  
   First, the scene is rendered from the light's point of view into a depth buffer (shadow map). Then, during the main camera pass, each fragment's distance to the light is compared against the stored depth; if farther, it is in shadow.
2. *Why do we add a small `shadow-bias`?*  
   To prevent self-shadowing artifacts ("shadow acne") caused by floating-point precision limits when comparing depths.

---

## CG-09: Interaction (Raycasting)

**What it is:**  
Clicking or hovering over a planet casts a ray from the camera through the mouse's normalized device coordinates (`[-1, 1]`) into the 3D scene to find the nearest intersected mesh. Hovering tints the planet and shows a light ring; clicking selects it and flies the camera to it.

**Formula:**  
`NDC_x = (2 · mouseX / width) − 1`, `NDC_y = 1 − (2 · mouseY / height)`

**Where it is implemented:**  
- `src/components/three/Planet.jsx` (`onClick`, `onPointerOver`, `onPointerOut`)
- `src/components/three/Sun.jsx` (`onClick`, `onPointerOver`, `onPointerOut`)

**Code excerpt (`src/components/three/Planet.jsx`):**
```jsx
onClick={(e) => {
  e.stopPropagation();
  selectPlanet(planet.id);
}}
onPointerOver={(e) => {
  e.stopPropagation();
  setHoveredId(planet.id);
  document.body.style.cursor = 'pointer';
}}
```

**How to demo it live:**  
1. Hover your cursor over any planet in the 3D canvas to see the hover highlight ring and pointer cursor.
2. Click the planet to select it, fly the camera to it, and update the right-hand Info Panel.

**Likely viva questions:**  
1. *Why do we call `e.stopPropagation()` in pointer handlers?*  
   A ray passes through multiple meshes along its line of sight; `stopPropagation()` ensures only the closest intersected planet triggers selection.
2. *What are Normalized Device Coordinates (NDC)?*  
   Screen coordinates mapped to `[-1, 1]` on X and Y so the raycaster can unproject them through the inverse projection and view matrices.

---

## CG-10: CG Debug Panel (Live Transformation Pipeline)

**What it is:**  
A collapsible live inspector in the right panel that displays the selected planet's world position `(x, y, z)`, orbital angle `θ`, spin rotation, active shading model, projection mode, FPS, and live `4×4` world matrix `M_world` (sampled at 5 Hz).

**Formula:**  
`M_world = M_orbit · M_tilt · M_spin` (read from `mesh.matrixWorld.elements`)

**Where it is implemented:**  
- `src/components/three/Scene.jsx` (`SimulationClockAndDebug`)
- `src/components/ui/DebugPanel.jsx`

**Code excerpt (`src/components/three/Scene.jsx`):**
```js
meshObj.updateWorldMatrix(true, false);
meshObj.getWorldPosition(worldPosVec.current);
setDebugSnapshot({
  name: planet ? planet.name : 'Sun',
  position: [worldPosVec.current.x, worldPosVec.current.y, worldPosVec.current.z],
  rotationY: meshObj.rotation.y,
  orbitAngle,
  worldMatrix: Array.from(meshObj.matrixWorld.elements),
  fps,
});
```

**How to demo it live:**  
1. Keep **CG Live Debug Panel** expanded in the right panel while the simulation plays.
2. Watch the translation column (4th column of `M_world`) and `Position (x, y, z)` update live, and switch **Shading** or **Projection** to see the panel reflect the change immediately.

**Likely viva questions:**  
1. *Which part of the 4×4 world matrix stores the planet's 3D translation?*  
   The 4th column (`elements[12], elements[13], elements[14]`), which matches `(x, y, z)` in the debug panel.
2. *Why is the debug snapshot throttled to 5 Hz (every 0.2s)?*  
   So the React UI stays responsive and readable without triggering 60 React re-renders per second.
