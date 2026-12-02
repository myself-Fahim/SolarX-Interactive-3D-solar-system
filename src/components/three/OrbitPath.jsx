/**
 * CG CONCEPT: Parametric Curve Discretization (Line Loop)
 * PRD: CG-01, CG-03
 * FORMULA: x(θ) = a·cos(θ) − c, z(θ) = b·sin(θ) sampled for θ ∈ [0, 2π]
 * EXPLANATION:
 *   An elliptical orbit is a continuous parametric curve, so to render it on
 *   the GPU we sample 160 evenly spaced angles θ and connect the resulting 3D
 *   points with line segments. Using the exact same orbit formula as the planet
 *   guarantees that the planet always travels directly along its visible path.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { buildOrbitPoints } from '../../lib/orbit.js';

export default function OrbitPath({
  semiMajorAxis,
  eccentricity,
  color = '#38bdf8',
  opacity = 0.28,
}) {
  const geometry = useMemo(() => {
    const pts = buildOrbitPoints(semiMajorAxis, eccentricity, 160).map(
      ([x, y, z]) => new THREE.Vector3(x, y, z)
    );
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [semiMajorAxis, eccentricity]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </line>
  );
}
