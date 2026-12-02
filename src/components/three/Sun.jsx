/**
 * CG CONCEPT: Polygon Sphere Modeling, Point Light & Raycast Selection
 * PRD: CG-01, CG-05, CG-09
 * FORMULA: Emissive radiance + PointLight from (0, 0, 0)
 * EXPLANATION:
 *   The Sun is modeled as a UV-mapped sphere mesh with an unlit material so it
 *   glows brightly regardless of scene lighting. A Three.js pointLight at
 *   (0, 0, 0) illuminates all orbiting planets radially outward. Pointer
 *   handlers allow clicking or hovering the Sun via raycasting.
 */

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { SUN_DATA } from '../../data/planets.js';
import { useSimStore } from '../../store/useSimStore.js';

export default function Sun({ wireframe = false }) {
  const meshRef = useRef(null);
  const sunTexture = useTexture(SUN_DATA.texture);

  const selectedId = useSimStore((s) => s.selectedId);
  const hoveredId = useSimStore((s) => s.hoveredId);
  const selectPlanet = useSimStore((s) => s.selectPlanet);
  const setHoveredId = useSimStore((s) => s.setHoveredId);

  const isHighlighted = selectedId === 'sun' || hoveredId === 'sun';

  useFrame((_, delta) => {
    const { isPlaying, speed } = useSimStore.getState();
    if (meshRef.current && isPlaying) {
      meshRef.current.rotation.y += 0.08 * speed * delta;
    }
  });

  return (
    <group name="sun-group">
      {/* Central point light illuminating the entire Solar System */}
      <pointLight
        position={[0, 0, 0]}
        intensity={2.8}
        distance={280}
        decay={0.12}
        color="#fff7ed"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={65}
        shadow-bias={-0.0004}
      />

      {/* Emissive Sun sphere */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          selectPlanet('sun');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId('sun');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId(null);
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[SUN_DATA.displayRadius, 48, 48]} />
        <meshBasicMaterial
          map={sunTexture}
          toneMapped={false}
          wireframe={wireframe}
        />
      </mesh>

      {/* Subtle selection / hover ring */}
      {isHighlighted && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[SUN_DATA.displayRadius * 1.16, SUN_DATA.displayRadius * 1.24, 64]}
          />
          <meshBasicMaterial
            color={selectedId === 'sun' ? '#22d3ee' : '#fde047'}
            transparent
            opacity={0.75}
            side={2}
          />
        </mesh>
      )}
    </group>
  );
}
