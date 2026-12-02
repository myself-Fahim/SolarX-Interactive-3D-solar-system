/**
 * CG CONCEPT: Point Cloud Rendering (Starfield Background)
 * PRD: CG-07, FR-01
 * FORMULA: Spherical-to-Cartesian conversion: x = r·sin(φ)·cos(θ), y = r·cos(φ), z = r·sin(φ)·sin(θ)
 * EXPLANATION:
 *   We generate 2,400 star positions uniformly distributed on a distant
 *   spherical shell (radius 220 to 360) and upload them as a single BufferGeometry
 *   rendered with Three.js Points. Using one draw call for thousands of stars
 *   keeps GPU overhead negligible.
 */

import { useMemo } from 'react';
import * as THREE from 'three';

export default function Starfield({ count = 2400 }) {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const radius = 220 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      // Subtle cool-white to warm-white star tint
      const tint = 0.78 + Math.random() * 0.22;
      colors[i * 3] = tint;
      colors[i * 3 + 1] = tint;
      colors[i * 3 + 2] = Math.min(1, tint + 0.08);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geom;
  }, [count]);

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.85}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.88}
        depthWrite={false}
      />
    </points>
  );
}
