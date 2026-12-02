/**
 * CG CONCEPT: Hierarchical Transformations, Fresnel Atmosphere & Raycasting
 * PRD: CG-01, CG-02, CG-03, CG-07, CG-09
 * FORMULA:
 *   M_world = M_orbit · M_tilt · M_spin
 *   θ = ω · t,  x = a·cos(θ) − c,  z = b·sin(θ)
 * EXPLANATION:
 *   Each planet uses a three-level hierarchy: OrbitPivot translates the planet
 *   along its elliptical orbit, TiltGroup applies the fixed axial tilt, and
 *   SpinMesh rotates around the tilted local Y axis. Earth also carries a
 *   slightly larger transparent sphere using our Fresnel atmosphere shader.
 */

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { computeEllipsePosition, computeOrbitAngle } from '../../lib/orbit.js';
import { simClock, useSimStore } from '../../store/useSimStore.js';
import {
  atmosphereVertexShader,
  atmosphereFragmentShader,
} from '../../shaders/atmosphere.glsl.js';
import PlanetMaterial from './PlanetMaterial.jsx';
import Moon from './Moon.jsx';
import Rings from './Rings.jsx';

export default function Planet({ planet }) {
  const orbitPivotRef = useRef(null);
  const spinMeshRef = useRef(null);

  const colorMap = useTexture(planet.texture);
  const axialTiltRad = (planet.axialTiltDeg * Math.PI) / 180;

  const renderMode = useSimStore((s) => s.renderMode);
  const shadingModel = useSimStore((s) => s.shadingModel);
  const projection = useSimStore((s) => s.projection);
  const showPlanetLabels = useSimStore((s) => s.showPlanetLabels);
  const selectedId = useSimStore((s) => s.selectedId);
  const hoveredId = useSimStore((s) => s.hoveredId);
  const eclipseMode = useSimStore((s) => s.eclipseMode);
  const selectPlanet = useSimStore((s) => s.selectPlanet);
  const setHoveredId = useSimStore((s) => s.setHoveredId);

  const isWireframe = renderMode === 'wireframe';
  const isSchematic = renderMode === 'schematic';
  const isSelected = selectedId === planet.id;
  const isHovered = hoveredId === planet.id;

  const atmosphereUniforms = useMemo(
    () => ({
      uGlowColor: { value: new THREE.Color('#38bdf8') },
      uLightPos: { value: new THREE.Vector3(0, 0, 0) },
      uPower: { value: 3.2 },
    }),
    []
  );

  // Performance rule: mutate refs directly inside useFrame; never call setState per frame.
  useFrame((_, delta) => {
    const { isPlaying, speed, eclipseMode: inEclipse } = useSimStore.getState();

    const orbitAngle =
      inEclipse && planet.id === 'earth'
        ? 0
        : computeOrbitAngle(
            simClock.simTime,
            planet.simOrbitalPeriod,
            planet.initialAngle
          );

    const [x, y, z] = computeEllipsePosition(
      planet.semiMajorAxis,
      planet.eccentricity,
      orbitAngle
    );

    if (orbitPivotRef.current) {
      orbitPivotRef.current.position.set(x, y, z);
    }

    if (spinMeshRef.current && isPlaying && !inEclipse) {
      spinMeshRef.current.rotation.y += planet.spinSpeed * speed * delta;
    }
  });

  return (
    <group ref={orbitPivotRef} name={`orbit-pivot-${planet.id}`}>
      {/* Axial tilt applied as a fixed Z-axis rotation on the parent group */}
      <group rotation={[0, 0, axialTiltRad]} name={`tilt-group-${planet.id}`}>
        <mesh
          ref={spinMeshRef}
          name={`spin-mesh-${planet.id}`}
          castShadow
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            selectPlanet(planet.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId(planet.id);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHoveredId(null);
            document.body.style.cursor = 'default';
          }}
        >
          <sphereGeometry args={[planet.displayRadius, 32, 32]} />
          <PlanetMaterial
            planet={planet}
            colorMap={colorMap}
            shadingModel={shadingModel}
            isWireframe={isWireframe}
            isSchematic={isSchematic}
            eclipseMode={eclipseMode}
          />
        </mesh>

        {/* Fresnel atmosphere halo around Earth */}
        {planet.id === 'earth' && !isWireframe && !isSchematic && (
          <mesh>
            <sphereGeometry args={[planet.displayRadius * 1.08, 32, 32]} />
            <shaderMaterial
              vertexShader={atmosphereVertexShader}
              fragmentShader={atmosphereFragmentShader}
              uniforms={atmosphereUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Saturn's rings live inside TiltGroup so they share Saturn's 26.7° tilt */}
        {planet.hasRings && (
          <Rings
            innerRadius={planet.ringInnerRadius}
            outerRadius={planet.ringOuterRadius}
            texturePath={planet.ringTexture}
            wireframe={isWireframe}
            schematic={isSchematic}
          />
        )}
      </group>

      {/* Selection / hover ring */}
      {(isSelected || isHovered) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[planet.displayRadius * 1.28, planet.displayRadius * 1.4, 48]}
          />
          <meshBasicMaterial
            color={isSelected ? '#22d3ee' : '#bae6fd'}
            transparent
            opacity={isSelected ? 0.85 : 0.5}
            side={2}
          />
        </mesh>
      )}

      {/* Moons are children of OrbitPivot so they automatically follow the planet */}
      {planet.moons.map((moon) => (
        <Moon key={moon.id} moon={moon} parentId={planet.id} />
      ))}

      {showPlanetLabels && (
        <Html
          position={[0, planet.displayRadius + 0.55, 0]}
          center
          distanceFactor={projection === 'orthographic' ? undefined : 26}
          style={{ pointerEvents: 'none' }}
        >
          <span
            className={`px-1.5 py-0.5 text-[11px] font-medium rounded whitespace-nowrap border ${
              isSelected
                ? 'bg-cyan-500/30 text-cyan-100 border-cyan-400'
                : 'bg-slate-950/75 text-cyan-200 border-cyan-500/30'
            }`}
          >
            {planet.name}
          </span>
        </Html>
      )}
    </group>
  );
}
