/**
 * CG CONCEPT: Custom UV Mapping on Ring Geometry
 * PRD: CG-01, CG-06, CG-07
 * FORMULA: u = (r − r_inner) / (r_outer − r_inner),  v = 0.5
 * EXPLANATION:
 *   Three.js's built-in RingGeometry uses planar (x, y) UVs by default, which
 *   distorts a 1D radial ring texture. We recompute each vertex's UV coordinate
 *   from its radial distance r = √(x² + y²) so u = 0 at the inner edge and
 *   u = 1 at the outer edge, mapping Saturn's ring bands and alpha transparency
 *   cleanly around all 360 degrees.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';

export default function Rings({
  innerRadius,
  outerRadius,
  texturePath,
  wireframe = false,
  schematic = false,
}) {
  const ringTexture = useTexture(texturePath);

  const geometry = useMemo(() => {
    const geom = new THREE.RingGeometry(innerRadius, outerRadius, 96, 1);
    const pos = geom.attributes.position;
    const uv = geom.attributes.uv;
    const vertex = new THREE.Vector3();

    for (let i = 0; i < pos.count; i += 1) {
      vertex.fromBufferAttribute(pos, i);
      const radius = Math.sqrt(vertex.x * vertex.x + vertex.y * vertex.y);
      const u = (radius - innerRadius) / (outerRadius - innerRadius);
      uv.setXY(i, u, 0.5);
    }

    uv.needsUpdate = true;
    return geom;
  }, [innerRadius, outerRadius]);

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial
        map={schematic ? null : ringTexture}
        color={schematic ? '#eab308' : '#ffffff'}
        transparent
        opacity={schematic ? 0.55 : 0.92}
        side={THREE.DoubleSide}
        depthWrite={false}
        roughness={0.8}
        wireframe={wireframe}
      />
    </mesh>
  );
}
