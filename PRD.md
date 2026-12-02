# SolarX – Interactive 3D Solar System Explorer
## Project Requirements Document (v2: Computer Graphics–focused)

| Item | Detail |
|---|---|
| Course | Computer Graphics |
| Project type | Interactive 3D web application |
| Team size | 2 |
| Duration | 2 weeks |
| Stack | Vite + React (JavaScript) + Three.js + React Three Fiber + Drei + Zustand + Tailwind CSS |
| Guiding rule | Every Computer Graphics concept must be **implemented visibly and simply**, so that each team member can explain it in the viva by pointing at a short, commented piece of code. |

---

## 1. Overview

SolarX is a web-based, real-time 3D simulation of the Solar System. Users can orbit the camera, click planets, control time, compare planets and switch between rendering modes.

The project is designed so that **the Computer Graphics concepts are the product**. The library (Three.js) is used for the WebGL plumbing. The important CG parts are written by the team: the transformation hierarchy, the orbit mathematics, the lighting equations inside GLSL shaders, the projection switch, the camera interpolation and the shadow-based eclipse.

## 2. Objectives

1. Build a real-time 3D Solar System with the Sun, 8 planets and selected moons.
2. Demonstrate the core CG pipeline: modeling → transformation → projection → lighting and shading → texturing → rasterization → interaction.
3. Write the key lighting and shading logic in custom GLSL shaders instead of relying only on built-in materials.
4. Provide a clean dashboard that controls the simulation and shows the CG concepts live (debug panel).
5. Keep every implementation small, commented and easy to explain.

---

## 3. Computer Graphics requirements (core of the project)

Each requirement lists **what to build** and **what to explain in the viva**.

### CG-01: Geometric modeling
- The Sun, planets and moons use sphere geometry (latitude/longitude segments).
- Saturn's rings use a ring geometry with custom UV mapping, so the ring texture runs from the inner to the outer edge.
- Orbit paths are drawn as line loops generated from the orbit equation (CG-03).
- The asteroid belt is about 1,500 small rocks drawn with **instanced rendering** (one draw call).
- *Explain:* polygon meshes, vertices and faces, segment count vs smoothness, and why instancing is fast.

### CG-02: Hierarchical transformations (scene graph)
- Build a hierarchy: `Sun → OrbitPivot (revolution) → PlanetGroup (axial tilt) → PlanetMesh (spin) → MoonPivot → Moon`.
- Each level applies exactly one transformation: translation, rotation or scaling.
- *Explain:* the final world matrix is the product of the parent matrices, `M_world = M_orbit · M_tilt · M_spin`, and a moon automatically follows its planet because it is a child in the hierarchy.

### CG-03: Orbits and animation (with written mathematics)
- Elliptical orbits in parametric form:
  - `x = a·cos(θ) − c`, `z = b·sin(θ)`, where `c = a·e` (the Sun sits at a focus) and `b = a·√(1 − e²)`
  - `θ = ω · t`, with `ω = 2π / orbitalPeriod`
- Axial rotation: `rotation.y += spinSpeed · Δt` (frame-rate independent).
- Axial tilt (for example Earth 23.4°) applied as a fixed rotation on the parent group.
- A single simulation clock with play, pause, reset and speed (0.5×, 1×, 2×, 5×, 10×).
- *Explain:* parametric curves, the ellipse and its focus, angular velocity, and why `Δt` makes motion frame-rate independent.

### CG-04: Projection and camera
- Perspective camera (default), and a toggle to an **orthographic camera** in Top View.
- Orbit, zoom and pan through OrbitControls.
- **Custom camera fly-to:** when a planet is selected, the camera moves smoothly using linear interpolation that the team writes:
  `P(t) = (1 − t)·P_start + t·P_end` with ease-in-out timing.
- *Explain:* perspective vs orthographic projection matrices, field of view, near/far planes and interpolation.

### CG-05: Lighting and shading models (custom GLSL)
- The Sun is a point light; planets show day and night sides.
- **Shading-model comparison**, selectable from the UI, all written as short custom shaders on the same planet:
  - **Flat shading:** one normal per face (computed from screen-space derivatives).
  - **Gouraud shading:** lighting computed in the **vertex** shader, colors interpolated.
  - **Phong shading:** normals interpolated, lighting computed in the **fragment** shader.
- Lighting equation (Phong reflection model), written out in the shader:
  `I = k_a·I_a + k_d·max(N·L, 0)·I_L + k_s·max(R·V, 0)^n·I_L`
- *Explain:* ambient, diffuse and specular terms, and why Gouraud misses small highlights that Phong shows.

### CG-06: Texture mapping
- UV-mapped color textures on all planets and moons.
- **Earth day/night shader:** blends a day texture and a city-lights night texture using `dot(N, L)`.
- **Specular map** on Earth: oceans are shiny, land is matte.
- **Normal (bump) map** on the Moon to show craters.
- Ring texture with an alpha channel for Saturn.
- *Explain:* UV coordinates, texture sampling, multi-texturing, and normal vs bump maps.

### CG-07: Visual effects and rendering
- Starfield background (points or skybox).
- **Atmosphere glow** around Earth using the **Fresnel effect**: `glow = pow(1 − dot(N, V), p)` on a slightly larger, transparent sphere.
- Sun glow through **bloom post-processing** (render pass → bloom pass).
- Wireframe mode (shows the mesh triangles).
- Transparency and blending for the rings and the atmosphere.
- *Explain:* alpha blending, additive blending, post-processing passes.

### CG-08: Shadows (eclipse)
- **Shadow mapping:** the Sun casts shadows, so in Eclipse mode the Moon's shadow falls on Earth.
- An "Eclipse demo" button aligns the Sun, Moon and Earth.
- *Explain:* rendering a depth map from the light's view, and the depth comparison that decides whether a point is in shadow.

### CG-09: Interaction (raycasting)
- Clicking a planet uses a ray from the camera through the mouse position to find the nearest intersected object.
- Hover highlight (outline or emissive tint) and selection highlight.
- *Explain:* converting screen coordinates to normalized device coordinates and casting a ray into the scene.

### CG-10: CG debug panel (makes the concepts visible)
- For the selected planet, the panel shows live: position (x, y, z), rotation angle, current θ, its **4×4 world matrix**, the active shading model, the projection type and FPS.
- *Explain:* a live view of the transformation pipeline. This is the strongest viva demonstration.

### Concept → implementation map (for the report and the viva)

| CG concept | Where it is implemented |
|---|---|
| Polygon modeling, instancing | `Planet.jsx`, `Rings.jsx`, `AsteroidBelt.jsx` |
| Hierarchical transformations | `Planet.jsx` group nesting, `Moon.jsx` |
| Parametric orbits, animation | `lib/orbit.js`, `useFrame` in `Planet.jsx` |
| Projection | `CameraRig.jsx` (perspective ↔ orthographic) |
| Interpolation | `lib/interpolate.js`, `CameraRig.jsx` |
| Phong reflection model | `shaders/phong.glsl.js` |
| Flat / Gouraud / Phong | `shaders/flat.glsl.js`, `shaders/gouraud.glsl.js`, `shaders/phong.glsl.js` |
| Texture mapping, multi-texturing | `shaders/earth.glsl.js` |
| Fresnel effect | `shaders/atmosphere.glsl.js` |
| Post-processing | `Effects.jsx` (bloom) |
| Shadow mapping | `Lighting.jsx`, Eclipse mode |
| Raycasting | `onPointerDown` / `onPointerOver` handlers in `Planet.jsx` |

---

## 4. Functional requirements

### Must have
- **FR-01** 3D Solar System: the Sun, 8 planets, orbit paths and a starfield; every planet spins and revolves.
- **FR-02** Planet selection by click, with highlight, camera fly-to and an information panel.
- **FR-03** Camera controls: rotate, zoom, pan, reset, focus on the selected planet.
- **FR-04** Simulation controls: play/pause, reset, speed 0.5× / 1× / 2× / 5× / 10×.
- **FR-05** Planet information panel: name, diameter, mass, distance from the Sun, orbital period, rotation period, number of moons, axial tilt, short description.
- **FR-06** Hierarchical moons: Earth's Moon, Phobos and Deimos (Mars), Io, Europa, Ganymede and Callisto (Jupiter), Titan (Saturn).

### Should have
- **FR-07** Render modes: Realistic, Schematic (flat colors + labels), Wireframe.
- **FR-08** Shading-model switch: Flat / Gouraud / Phong (CG-05).
- **FR-09** Projection switch: Perspective / Orthographic Top View (CG-04).
- **FR-10** Show or hide: orbits, planet labels, moon labels, asteroid belt.
- **FR-11** Planet comparison: choose two planets and see their values side by side (with a relative size preview).
- **FR-12** CG debug panel (CG-10).
- **FR-13** Eclipse demo with shadow mapping (CG-08).

### Could have
- Planet search, fullscreen mode, keyboard shortcuts (Space = pause, R = reset, 1–8 = select planet), a short educational quiz.

---

## 5. User interface

A dark "mission control" layout:

| Area | Contents |
|---|---|
| Top bar | Logo "SOLARX", simulation status (PLAYING / PAUSED), fullscreen button |
| Center | Full-size 3D canvas |
| Left panel | Planet selector, render mode, shading model, projection, visibility toggles |
| Right panel | Selected-planet information, and the CG debug panel (collapsible) |
| Bottom bar | Play/pause, reset, speed buttons, simulation date/time |
| Modal | Planet comparison |

Design guidelines: navy or black background, cyan accent, translucent "glass" panels, clear typography, responsive down to a 1280-pixel-wide laptop screen.

A small note in the UI states: *"Sizes and distances are scaled for visibility; this is an educational visualization, not a physically accurate model."*

---

## 6. Non-functional requirements

- **NFR-01 Performance:** at least 50 FPS on an ordinary laptop. Animation runs in `useFrame` and mutates objects through refs; React state is **not** updated every frame.
- **NFR-02 Explainability:** every CG file starts with a comment block naming the concept, the formula and a one-paragraph explanation. Shaders are short (under about 60 lines each) and every line of lighting math is commented.
- **NFR-03 Simplicity:** plain JavaScript (no TypeScript), no backend, a small number of dependencies.
- **NFR-04 Maintainability:** planet data lives in one data file; 3D components and UI components are separate.
- **NFR-05 Honesty of scale:** real values are shown in the information panel; the 3D scene uses visually scaled values.

---

## 7. Project structure

```
solarx/
├── public/textures/            # planet, moon, ring, normal, specular, night textures
├── src/
│   ├── data/planets.js         # all planet and moon data (real + display values)
│   ├── store/useSimStore.js    # Zustand: time, speed, paused, selection, modes
│   ├── lib/
│   │   ├── orbit.js            # ellipse orbit math
│   │   └── interpolate.js      # lerp + easing for the camera
│   ├── shaders/
│   │   ├── flat.glsl.js
│   │   ├── gouraud.glsl.js
│   │   ├── phong.glsl.js
│   │   ├── earth.glsl.js       # day/night + specular map
│   │   └── atmosphere.glsl.js  # Fresnel glow
│   ├── components/three/
│   │   ├── Scene.jsx           # Canvas, lights, effects, all objects
│   │   ├── Sun.jsx
│   │   ├── Planet.jsx          # hierarchy + animation + selection
│   │   ├── Moon.jsx
│   │   ├── Rings.jsx
│   │   ├── OrbitPath.jsx
│   │   ├── AsteroidBelt.jsx    # instanced mesh
│   │   ├── Starfield.jsx
│   │   ├── CameraRig.jsx       # projection switch + fly-to
│   │   └── Effects.jsx         # bloom
│   ├── components/ui/          # TopBar, LeftPanel, InfoPanel, DebugPanel, BottomBar, CompareModal
│   ├── App.jsx
│   └── main.jsx
├── docs/CG_EXPLAINED.md        # viva guide: one section per CG concept
└── README.md
```

---

## 8. Timeline (14 days)

| Days | Work | Checkpoint |
|---|---|---|
| 1–2 | Setup, canvas, camera, Sun, one planet, data file | One textured planet orbits the Sun |
| 3–4 | All planets, hierarchy, tilt, elliptical orbits, orbit lines | Full system animates |
| 5–6 | Simulation clock, controls, selection, fly-to camera | Click-to-focus works |
| 7–8 | Custom shaders: Phong / Gouraud / flat, Earth day/night, atmosphere | Shading switch works |
| 9–10 | Dashboard UI, information panel, comparison, visibility toggles | Complete UI |
| 11–12 | Orthographic top view, moons, rings, asteroid belt, bloom, eclipse shadows, debug panel | All CG features done |
| 13 | Performance, bug fixing, browser testing | Stable 50+ FPS |
| 14 | `CG_EXPLAINED.md`, screenshots, slides, viva practice | Ready to submit |

## 9. Team responsibilities

| Member 1: 3D and CG | Member 2: UI and integration |
|---|---|
| Scene, hierarchy, orbits, animation | React setup, store, dashboard layout |
| Shaders (shading models, Earth, atmosphere) | Information panel, comparison, toggles |
| Camera rig, projection, fly-to | Debug panel, bottom bar, keyboard shortcuts |
| Shadows, bloom, asteroid belt | Responsiveness, testing |

Both members write `CG_EXPLAINED.md` together, and **each member must be able to explain every CG concept**, not only their own part.

## 10. Deliverables

1. Working web application (deployed link + source code).
2. `docs/CG_EXPLAINED.md` viva guide.
3. Project report with the concept → implementation map and screenshots of every mode.
4. Presentation slides with a live demo script.

## 11. Scope and priorities

| Priority | Features |
|---|---|
| Must | CG-01 to CG-04, CG-09, FR-01 to FR-06 |
| Should | CG-05 to CG-08, CG-10, FR-07 to FR-13 |
| Could | Search, fullscreen, shortcuts, quiz |

**Rule:** finish and test every Must item before starting a Should item. A smaller project that works and can be explained scores higher than a larger one that is half finished.