/**
 * CG CONCEPT: Shading Model Switching (Flat / Gouraud / Phong) & Earth Day/Night
 * PRD: CG-05, CG-06
 * FORMULA: I = k_a·I_a + k_d·max(N·L, 0)·I_L + k_s·max(R·V, 0)^n·I_L
 * EXPLANATION:
 *   Selects the active GLSL shader program for a planet: Flat (per-face normal),
 *   Gouraud (per-vertex lighting), or Phong (per-pixel lighting). In Realistic
 *   + Phong mode, Earth uses a dedicated multi-texture shader blending day,
 *   night city lights, and an ocean specular map. In Eclipse mode, Earth falls
 *   back to MeshStandardMaterial so Three.js shadow maps render the Moon's umbra.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { flatVertexShader, flatFragmentShader } from '../../shaders/flat.glsl.js';
import { gouraudVertexShader, gouraudFragmentShader } from '../../shaders/gouraud.glsl.js';
import { phongVertexShader, phongFragmentShader } from '../../shaders/phong.glsl.js';
import { earthVertexShader, earthFragmentShader } from '../../shaders/earth.glsl.js';

function EarthDayNightMaterial({ planet, colorMap }) {
  const [nightMap, specularMap] = useTexture([
    planet.nightTexture,
    planet.specularTexture,
  ]);

  const uniforms = useMemo(
    () => ({
      uDayMap: { value: colorMap },
      uNightMap: { value: nightMap },
      uSpecularMap: { value: specularMap },
      uLightPos: { value: new THREE.Vector3(0, 0, 0) },
      uShininess: { value: planet.shininess || 48 },
    }),
    [colorMap, nightMap, specularMap, planet.shininess]
  );

  return (
    <shaderMaterial
      vertexShader={earthVertexShader}
      fragmentShader={earthFragmentShader}
      uniforms={uniforms}
    />
  );
}

export default function PlanetMaterial({
  planet,
  colorMap,
  shadingModel,
  isWireframe,
  isSchematic,
  eclipseMode,
}) {
  const shaderPair = useMemo(() => {
    if (shadingModel === 'flat') {
      return { vertexShader: flatVertexShader, fragmentShader: flatFragmentShader };
    }
    if (shadingModel === 'gouraud') {
      return {
        vertexShader: gouraudVertexShader,
        fragmentShader: gouraudFragmentShader,
      };
    }
    return { vertexShader: phongVertexShader, fragmentShader: phongFragmentShader };
  }, [shadingModel]);

  const uniforms = useMemo(
    () => ({
      uMap: { value: colorMap },
      uColor: { value: new THREE.Color(planet.color) },
      uHasMap: { value: Boolean(colorMap) },
      uLightPos: { value: new THREE.Vector3(0, 0, 0) },
      uShininess: { value: planet.shininess || 24 },
    }),
    [colorMap, planet.color, planet.shininess]
  );

  if (isWireframe || isSchematic || (eclipseMode && planet.id === 'earth')) {
    return (
      <meshStandardMaterial
        map={isSchematic || isWireframe ? null : colorMap}
        color={isSchematic || isWireframe ? planet.color : '#ffffff'}
        roughness={0.75}
        metalness={0.05}
        wireframe={isWireframe}
      />
    );
  }

  if (planet.id === 'earth' && shadingModel === 'phong') {
    return <EarthDayNightMaterial planet={planet} colorMap={colorMap} />;
  }

  return (
    <shaderMaterial
      key={shadingModel}
      vertexShader={shaderPair.vertexShader}
      fragmentShader={shaderPair.fragmentShader}
      uniforms={uniforms}
    />
  );
}
