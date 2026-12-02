/**
 * CG CONCEPT: Instanced Rendering (Single Draw Call for 1,500 Asteroids)
 * PRD: CG-01
 * FORMULA: M_instance_i = T(r_i·cos θ_i, y_i, r_i·sin θ_i) · R(rx_i, ry_i) · S(s_i)
 * EXPLANATION:
 *   Drawing 1,500 separate asteroid meshes would require 1,500 CPU-to-GPU draw
 *   calls. With Three.js InstancedMesh, we upload one dodecahedron geometry and
 *   an array of 1,500 4×4 transformation matrices, rendering the entire belt
 *   between Mars and Jupiter in a single draw call.
 */

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { simClock, useSimStore } from '../../store/useSimStore.js';

export default function AsteroidBelt({ count = 1500 }) {
  const meshRef = useRef(null);
  const showAsteroidBelt = useSimStore((s) => s.showAsteroidBelt);
  const renderMode = useSimStore((s) => s.renderMode);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const asteroids = useMemo(() => {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      const radius = 23.5 + Math.random() * 4.2;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 1.4;
      const scale = 0.04 + Math.random() * 0.08;
      const speed = 0.03 + Math.random() * 0.03;
      const rotX = Math.random() * Math.PI;
      const rotY = Math.random() * Math.PI;
      list.push({ radius, angle, y, scale, speed, rotX, rotY });
    }
    return list;
  }, [count]);

  const updateMatrices = (time) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < asteroids.length; i += 1) {
      const a = asteroids[i];
      const theta = a.angle + time * a.speed;
      dummy.position.set(
        a.radius * Math.cos(theta),
        a.y,
        a.radius * Math.sin(theta)
      );
      dummy.rotation.set(a.rotX + time * 0.2, a.rotY + time * 0.15, 0);
      dummy.scale.setScalar(a.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  useEffect(() => {
    updateMatrices(simClock.simTime);
  });

  useFrame(() => {
    const { isPlaying, eclipseMode } = useSimStore.getState();
    if (isPlaying && !eclipseMode && showAsteroidBelt) {
      updateMatrices(simClock.simTime);
    }
  });

  if (!showAsteroidBelt) return null;

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color="#94a3b8"
        roughness={0.9}
        metalness={0.1}
        wireframe={renderMode === 'wireframe'}
      />
    </instancedMesh>
  );
}
