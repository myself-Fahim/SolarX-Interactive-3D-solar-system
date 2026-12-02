/**
 * CG CONCEPT: Linear Interpolation (Lerp) & Ease-In-Out Timing
 * PRD: CG-04
 * FORMULA:
 *   P(t) = (1 − t) · P_start + t · P_end
 *   easeInOut(t) = 4t³  (for t < 0.5),  1 − (−2t + 2)³ / 2  (for t ≥ 0.5)
 * EXPLANATION:
 *   When the user selects a planet, we do not snap the camera abruptly. Instead,
 *   we advance a normalized parameter t from 0 to 1, pass it through a smooth
 *   cubic ease-in-out curve so motion starts and ends gently, and linearly
 *   interpolate both the camera position and its look-at target between start
 *   and end 3D vectors.
 */

export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

/**
 * Cubic ease-in-out mapping t ∈ [0, 1] -> [0, 1] with zero velocity at both ends.
 */
export function easeInOut(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Scalar linear interpolation: (1 - t) * start + t * end
 */
export function lerp(start, end, t) {
  return (1 - t) * start + t * end;
}

/**
 * 3D vector linear interpolation into an existing THREE.Vector3 `out`.
 */
export function lerpVector3(startVec, endVec, t, out) {
  out.set(
    lerp(startVec.x, endVec.x, t),
    lerp(startVec.y, endVec.y, t),
    lerp(startVec.z, endVec.z, t)
  );
  return out;
}
