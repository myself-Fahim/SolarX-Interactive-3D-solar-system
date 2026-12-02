/**
 * CG CONCEPT: Hierarchical Transformations (Moon Orbiting a Planet)
 * PRD: CG-02, FR-06
 * FORMULA: M_moon_world = M_planet_orbit · M_moon_pivot_rotation · M_moon_offset
 * EXPLANATION:
 *   Each Moon is rendered inside a MoonPivot group that is a child of the
 *   planet's OrbitPivot. Because matrix transforms multiply down the scene
 *   graph, rotating MoonPivot around Y makes the moon orbit its parent planet
 *   while automatically following the planet around the Sun.
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import { simClock, useSimStore } from '../../store/useSimStore.js';
import { computeOrbitAngle } from '../../lib/orbit.js';

function TexturedMoonMesh({ moon, wireframe, showSchematic }) {
  const colorMap = useTexture(moon.texture);
  return (
    <mesh castShadow receiveShadow>
      <sphereGeometry args={[moon.displayRadius, 24, 24]} />
      <meshStandardMaterial
        map={showSchematic ? null : colorMap}
        bumpMap={showSchematic ? null : colorMap}
        bumpScale={0.04}
        color={showSchematic ? moon.color : '#ffffff'}
        roughness={0.88}
        metalness={0.02}
        wireframe={wireframe}
      />
    </mesh>
  );
}

export default function Moon({ moon, parentId }) {
  const moonPivotRef = useRef(null);
  const wireframe = useSimStore((s) => s.renderMode === 'wireframe');
  const showSchematic = useSimStore((s) => s.renderMode === 'schematic');
  const showMoonLabels = useSimStore((s) => s.showMoonLabels);
  const projection = useSimStore((s) => s.projection);

  useFrame(() => {
    if (!moonPivotRef.current) return;

    const { eclipseMode } = useSimStore.getState();

    // In Eclipse Demo mode, align Earth's Moon directly between the Sun and Earth.
    // Earth sits at angle 0 -> (+a*(1-e), 0, 0), so the Sun is in the -X direction.
    // Moon at local (-orbitRadius, 0, 0) corresponds to MoonPivot rotation.y = Math.PI.
    if (eclipseMode && parentId === 'earth' && moon.id === 'moon') {
      moonPivotRef.current.rotation.y = Math.PI;
      return;
    }

    const angle = computeOrbitAngle(
      simClock.simTime,
      moon.simOrbitalPeriod,
      moon.initialAngle
    );
    moonPivotRef.current.rotation.y = angle;
  });

  return (
    <group ref={moonPivotRef} name={`moon-pivot-${moon.id}`}>
      <group position={[moon.orbitRadius, 0, 0]}>
        {moon.texture && !showSchematic ? (
          <TexturedMoonMesh
            moon={moon}
            wireframe={wireframe}
            showSchematic={showSchematic}
          />
        ) : (
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[moon.displayRadius, 20, 20]} />
            <meshStandardMaterial
              color={moon.color}
              roughness={0.85}
              metalness={0.05}
              wireframe={wireframe}
            />
          </mesh>
        )}

        {showMoonLabels && (
          <Html
            position={[0, moon.displayRadius + 0.18, 0]}
            center
            distanceFactor={projection === 'orthographic' ? undefined : 18}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-950/75 text-slate-300 border border-slate-700/60 whitespace-nowrap">
              {moon.name}
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}
