# SolarX — Interactive 3D Solar System Explorer

A university Computer Graphics course project built with **React**, **Three.js**, **React Three Fiber**, **Drei**, **Postprocessing**, **Zustand**, and **Tailwind CSS** (plain JavaScript/JSX).

**Live Demo:** https://solarx-interactive-3d-solar-system.vercel.app/

> *Sizes and distances are scaled for visibility; this is an educational visualization, not a physically accurate model.*

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build
npm run preview
```

---

## Controls

| Input | Action |
|---|---|
| **Left-click + drag** | Orbit camera |
| **Scroll wheel** | Zoom in / out |
| **Right-click + drag** | Pan camera |
| **Click planet / Sun** | Select body & fly camera to it |
| **`Space`** | Play / Pause simulation |
| **`R`** | Reset camera to Solar System overview |
| **`1` – `8`** | Select Mercury through Neptune |

---

## Implemented Computer Graphics Concepts

- **CG-01 Geometric Modeling & Instancing:** Sphere meshes, custom radial-UV ring geometry (`Rings.jsx`), parametric orbit line loops (`OrbitPath.jsx`), and 1,500-rock `InstancedMesh` asteroid belt (`AsteroidBelt.jsx`).
- **CG-02 Hierarchical Transformations:** `OrbitPivot → TiltGroup → SpinMesh` and `MoonPivot → Moon` scene graph (`Planet.jsx`, `Moon.jsx`).
- **CG-03 Parametric Orbits & Animation:** Elliptical orbits `x = a·cos(θ) − c`, `z = b·sin(θ)` with the Sun at the focus (`lib/orbit.js`), frame-rate-independent `Δt` animation via refs in `useFrame`.
- **CG-04 Projection & Camera Interpolation:** Perspective ↔ Orthographic Top View toggle and hand-written `lerp` + cubic `easeInOut` camera fly-to (`lib/interpolate.js`, `CameraRig.jsx`).
- **CG-05 Custom GLSL Shading Models:** Live-switchable **Flat**, **Gouraud**, and **Phong** shaders implementing the Phong reflection model (`shaders/*.glsl.js`).
- **CG-06 Texture Mapping:** Planet/Sun/Moon textures, Earth day/night city-lights blend + ocean specular map (`shaders/earth.glsl.js`), Moon crater bump map, and Saturn alpha ring map.
- **CG-07 Visual Effects:** 2,400-point starfield, Fresnel atmosphere glow (`shaders/atmosphere.glsl.js`), Bloom post-processing on the Sun (`Effects.jsx`), and Wireframe mode.
- **CG-08 Shadow Mapping (Eclipse Demo):** Sun `pointLight` shadow map casting the Moon's shadow onto Earth when aligned in Eclipse Demo mode.
- **CG-09 Raycasting:** Hover highlight and click-to-select on all planets and the Sun.
- **CG-10 CG Debug Panel:** Live position, orbital angle `θ`, spin rotation, `4×4` world matrix, active shading/projection, and FPS sampled at 5 Hz.

---

## Project Structure

```
solarx/
├── public/textures/            # 2K planet, moon, ring, night & specular textures
├── src/
│   ├── data/planets.js         # Real astronomical + display values for Sun, 8 planets, 8 moons
│   ├── store/useSimStore.js    # Zustand store + shared simClock ref
│   ├── lib/
│   │   ├── orbit.js            # Parametric ellipse math
│   │   └── interpolate.js      # Lerp + cubic ease-in-out
│   ├── shaders/
│   │   ├── flat.glsl.js        # Per-face normal via dFdx/dFdy
│   │   ├── gouraud.glsl.js     # Per-vertex Phong lighting
│   │   ├── phong.glsl.js       # Per-pixel Phong lighting
│   │   ├── earth.glsl.js       # Day/night blend + ocean specular mask
│   │   └── atmosphere.glsl.js  # Fresnel rim glow
│   ├── components/three/       # Scene, Sun, Planet, PlanetMaterial, Moon, Rings, OrbitPath, AsteroidBelt, Starfield, CameraRig, Effects
│   ├── components/ui/          # TopBar, LeftPanel, InfoPanel, DebugPanel, BottomBar, CompareModal
│   ├── App.jsx
│   └── main.jsx
├── docs/CG_EXPLAINED.md        # Viva preparation guide (CG-01 to CG-10)
└── README.md
```

---

## Texture Credits

Planet, Sun, Moon, and Saturn ring textures are from **Solar System Scope** (`https://www.solarsystemscope.com/textures/`), licensed under **CC BY 4.0**.

Files stored in `public/textures/`:
- `2k_sun.jpg`
- `2k_mercury.jpg`
- `2k_venus_surface.jpg`
- `2k_earth_daymap.jpg`
- `2k_earth_nightmap.jpg`
- `2k_earth_specular_map.png` (converted from `2k_earth_specular_map.tif`)
- `2k_moon.jpg`
- `2k_mars.jpg`
- `2k_jupiter.jpg`
- `2k_saturn.jpg`
- `2k_saturn_ring_alpha.png`
- `2k_uranus.jpg`
- `2k_neptune.jpg`
