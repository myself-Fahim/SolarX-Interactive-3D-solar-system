/**
 * CG CONCEPT: 3D Scene Graph & Single Simulation Clock
 * PRD: CG-01, CG-02, CG-03, CG-04, CG-07
 * FORMULA: simTime += Δt · speed (when playing)
 * EXPLANATION:
 *   Scene.jsx mounts the WebGL Canvas, drives the shared simulation clock in
 *   useFrame (throttling UI date updates to 5 Hz), and coordinates CameraRig,
 *   Sun, Starfield, all 8 planets with moons, and elliptical orbit paths.
 */

import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANETS } from '../../data/planets.js';
import { computeOrbitAngle } from '../../lib/orbit.js';
import { simClock, useSimStore } from '../../store/useSimStore.js';
import Sun from './Sun.jsx';
import Planet from './Planet.jsx';
import OrbitPath from './OrbitPath.jsx';
import Starfield from './Starfield.jsx';
import AsteroidBelt from './AsteroidBelt.jsx';
import CameraRig from './CameraRig.jsx';
import Effects from './Effects.jsx';

function SimulationClockAndDebug() {
  const { scene } = useThree();
  const uiTimerRef = useRef(0);
  const frameCountRef = useRef(0);
  const worldPosVec = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const { isPlaying, speed, eclipseMode, selectedId, setSimDays, setDebugSnapshot } =
      useSimStore.getState();

    if (isPlaying && !eclipseMode) {
      simClock.simTime += delta * speed;
    }

    frameCountRef.current += 1;
    uiTimerRef.current += delta;

    // Throttle React store updates to at most 5 Hz (every 0.2s) per NFR-01.
    if (uiTimerRef.current >= 0.2) {
      const fps = Math.round(frameCountRef.current / uiTimerRef.current);
      frameCountRef.current = 0;
      uiTimerRef.current = 0;

      setSimDays(simClock.simTime * 12.175);

      const targetId = selectedId || 'earth';
      const planet = PLANETS.find((p) => p.id === targetId);
      const meshObj =
        targetId === 'sun'
          ? scene.getObjectByName('sun-group')
          : scene.getObjectByName(`spin-mesh-${targetId}`);

      if (meshObj) {
        meshObj.updateWorldMatrix(true, false);
        meshObj.getWorldPosition(worldPosVec.current);

        const orbitAngle = planet
          ? eclipseMode && planet.id === 'earth'
            ? 0
            : computeOrbitAngle(
                simClock.simTime,
                planet.simOrbitalPeriod,
                planet.initialAngle
              )
          : 0;

        setDebugSnapshot({
          name: planet ? planet.name : 'Sun',
          position: [
            worldPosVec.current.x,
            worldPosVec.current.y,
            worldPosVec.current.z,
          ],
          rotationY: meshObj.rotation.y,
          orbitAngle,
          worldMatrix: Array.from(meshObj.matrixWorld.elements),
          fps,
        });
      }
    }
  });

  return null;
}

export default function Scene() {
  const showOrbits = useSimStore((s) => s.showOrbits);
  const renderMode = useSimStore((s) => s.renderMode);
  const selectedId = useSimStore((s) => s.selectedId);

  return (
    <Canvas shadows dpr={[1, 2]} className="w-full h-full">
      <color attach="background" args={['#050814']} />
      <ambientLight intensity={0.18} />

      <CameraRig />
      <SimulationClockAndDebug />
      <Starfield />
      <AsteroidBelt />
      <Effects />

      <Suspense fallback={null}>
        <Sun wireframe={renderMode === 'wireframe'} />

        {PLANETS.map((planet) => (
          <group key={planet.id}>
            {showOrbits && (
              <OrbitPath
                semiMajorAxis={planet.semiMajorAxis}
                eccentricity={planet.eccentricity}
                color={selectedId === planet.id ? '#22d3ee' : planet.color}
                opacity={selectedId === planet.id ? 0.65 : 0.26}
              />
            )}
            <Planet planet={planet} />
          </group>
        ))}
      </Suspense>
    </Canvas>
  );
}
