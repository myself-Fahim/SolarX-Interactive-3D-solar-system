/**
 * CG CONCEPT: Perspective vs. Orthographic Projection & Camera Fly-To Interpolation
 * PRD: CG-04
 * FORMULA:
 *   P(u) = (1 − u) · P_start + u · P_end,  where u = easeInOut(elapsed / duration)
 * EXPLANATION:
 *   Perspective projection scales objects inversely with depth (1/z), creating
 *   foreshortening for natural 3D exploration. Orthographic projection uses
 *   parallel rays with no depth scaling, which is ideal for an undistorted Top
 *   View of orbital ellipses. CameraRig switches between both cameras and
 *   drives smooth fly-to transitions using our hand-written lerp + easing.
 */

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { easeInOut, lerpVector3 } from '../../lib/interpolate.js';
import { PLANETS, SUN_DATA } from '../../data/planets.js';
import { useSimStore } from '../../store/useSimStore.js';

const DEFAULT_PERSP_POS = new THREE.Vector3(0, 32, 68);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);
const FLY_DURATION = 1.1; // seconds

export default function CameraRig() {
  const controlsRef = useRef(null);
  const orthoRef = useRef(null);
  const { camera, scene } = useThree();

  const projection = useSimStore((s) => s.projection);
  const selectedId = useSimStore((s) => s.selectedId);
  const flyToTrigger = useSimStore((s) => s.flyToTrigger);
  const cameraResetTrigger = useSimStore((s) => s.cameraResetTrigger);

  const flyState = useRef({
    active: false,
    elapsed: 0,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    focusId: null,
  });

  // Track previous planet position so the camera follows the orbiting planet smoothly.
  const prevTrackedPos = useRef(new THREE.Vector3());
  const hasTrackedPos = useRef(false);
  const tempVec = useRef(new THREE.Vector3());

  // Start a fly-to animation whenever a planet or the Sun is selected.
  useEffect(() => {
    if (!selectedId || flyToTrigger === 0 || projection === 'orthographic') return;

    const controls = controlsRef.current;
    if (!controls) return;

    let targetPos = new THREE.Vector3(0, 0, 0);
    let radius = SUN_DATA.displayRadius;

    if (selectedId !== 'sun') {
      const planet = PLANETS.find((p) => p.id === selectedId);
      const pivotObj = scene.getObjectByName(`orbit-pivot-${selectedId}`);
      if (pivotObj) {
        pivotObj.getWorldPosition(targetPos);
      }
      if (planet) {
        radius = planet.hasRings ? planet.ringOuterRadius * 0.85 : planet.displayRadius;
      }
    }

    const { eclipseMode } = useSimStore.getState();
    const offset =
      eclipseMode && selectedId === 'earth'
        ? new THREE.Vector3(-radius * 2.5, radius * 1.1, radius * 3.8)
        : new THREE.Vector3(radius * 3.4, radius * 1.9, radius * 4.2);

    flyState.current.active = true;
    flyState.current.elapsed = 0;
    flyState.current.startPos.copy(camera.position);
    flyState.current.endPos.copy(targetPos).add(offset);
    flyState.current.startTarget.copy(controls.target);
    flyState.current.endTarget.copy(targetPos);
    flyState.current.focusId = selectedId;

    prevTrackedPos.current.copy(targetPos);
    hasTrackedPos.current = true;
  }, [flyToTrigger, selectedId, projection, camera, scene]);

  // Reset camera to full Solar System overview.
  useEffect(() => {
    if (cameraResetTrigger === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    hasTrackedPos.current = false;

    if (projection === 'orthographic') {
      if (orthoRef.current) {
        orthoRef.current.position.set(0, 150, 0.1);
        orthoRef.current.zoom = 4.5;
        orthoRef.current.updateProjectionMatrix();
      }
      controls.target.set(0, 0, 0);
      controls.update();
      return;
    }

    flyState.current.active = true;
    flyState.current.elapsed = 0;
    flyState.current.startPos.copy(camera.position);
    flyState.current.endPos.copy(DEFAULT_PERSP_POS);
    flyState.current.startTarget.copy(controls.target);
    flyState.current.endTarget.copy(DEFAULT_TARGET);
    flyState.current.focusId = null;
  }, [cameraResetTrigger, projection, camera]);

  // Reset Orthographic Top View when switching into orthographic projection.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (projection === 'orthographic') {
      flyState.current.active = false;
      hasTrackedPos.current = false;
      if (orthoRef.current) {
        orthoRef.current.position.set(0, 150, 0.1);
        orthoRef.current.zoom = 4.5;
        orthoRef.current.lookAt(0, 0, 0);
        orthoRef.current.updateProjectionMatrix();
      }
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [projection]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (projection === 'orthographic') {
      controls.update();
      return;
    }

    const fly = flyState.current;

    // 1. Keep target updated if we are flying to a moving planet
    if (fly.active && fly.focusId && fly.focusId !== 'sun') {
      const pivotObj = scene.getObjectByName(`orbit-pivot-${fly.focusId}`);
      if (pivotObj) {
        pivotObj.getWorldPosition(tempVec.current);
        const shift = tempVec.current.clone().sub(fly.endTarget);
        fly.endTarget.add(shift);
        fly.endPos.add(shift);
        prevTrackedPos.current.copy(tempVec.current);
      }
    }

    // 2. Advance our hand-written lerp + easeInOut fly-to interpolation
    if (fly.active) {
      fly.elapsed += delta;
      const rawT = Math.min(1, fly.elapsed / FLY_DURATION);
      const easedT = easeInOut(rawT);

      lerpVector3(fly.startPos, fly.endPos, easedT, camera.position);
      lerpVector3(fly.startTarget, fly.endTarget, easedT, controls.target);

      if (rawT >= 1) {
        fly.active = false;
      }
      controls.update();
      return;
    }

    // 3. After fly-to finishes, gently follow the selected planet's orbital motion
    if (selectedId && selectedId !== 'sun') {
      const pivotObj = scene.getObjectByName(`orbit-pivot-${selectedId}`);
      if (pivotObj) {
        pivotObj.getWorldPosition(tempVec.current);
        if (hasTrackedPos.current) {
          const deltaMove = tempVec.current.clone().sub(prevTrackedPos.current);
          camera.position.add(deltaMove);
          controls.target.add(deltaMove);
        }
        prevTrackedPos.current.copy(tempVec.current);
        hasTrackedPos.current = true;
      }
    }

    controls.update();
  });

  return (
    <>
      <PerspectiveCamera
        makeDefault={projection === 'perspective'}
        position={[0, 32, 68]}
        fov={50}
        near={0.1}
        far={1000}
      />

      <OrthographicCamera
        ref={orthoRef}
        makeDefault={projection === 'orthographic'}
        position={[0, 150, 0.1]}
        zoom={4.5}
        near={0.1}
        far={500}
      />

      <OrbitControls
        key={projection}
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        enableRotate={projection === 'perspective'}
        minDistance={2.5}
        maxDistance={220}
        minZoom={1.5}
        maxZoom={40}
      />
    </>
  );
}
