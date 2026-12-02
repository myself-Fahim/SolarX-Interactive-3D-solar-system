/**
 * CG CONCEPT: Parametric Elliptical Orbits
 * PRD: CG-03
 * FORMULA:
 *   x(θ) = a · cos(θ) − c,  z(θ) = b · sin(θ)
 *   where c = a · e (focal distance), b = a · √(1 − e²) (semi-minor axis),
 *   and θ = ω · t with ω = 2π / orbitalPeriod.
 * EXPLANATION:
 *   Planets travel along ellipses with the Sun sitting at one focus rather than
 *   the geometric center. By offsetting x by c = a·e, the Sun at (0, 0, 0) lies
 *   at the focus. As simulation time t advances, the angle θ grows linearly at
 *   angular velocity ω, and plugging θ into the parametric equations gives the
 *   planet's 3D position on the orbital plane (y = 0).
 */

/**
 * Compute the orbital angle θ (in radians) at simulation time `simTime`.
 */
export function computeOrbitAngle(simTime, orbitalPeriod, initialAngle = 0) {
  const angularVelocity = (2 * Math.PI) / orbitalPeriod;
  return initialAngle + angularVelocity * simTime;
}

/**
 * Compute the 3D position [x, y, z] on an elliptical orbit with the Sun at the focus.
 */
export function computeEllipsePosition(semiMajorAxis, eccentricity, orbitAngle) {
  const focalOffset = semiMajorAxis * eccentricity;
  const semiMinorAxis = semiMajorAxis * Math.sqrt(1 - eccentricity * eccentricity);

  const x = semiMajorAxis * Math.cos(orbitAngle) - focalOffset;
  const z = semiMinorAxis * Math.sin(orbitAngle);

  return [x, 0, z];
}

/**
 * Sample points around a full [0, 2π] ellipse for drawing the orbit line loop.
 */
export function buildOrbitPoints(semiMajorAxis, eccentricity, segments = 128) {
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const theta = (i / segments) * Math.PI * 2;
    const [x, y, z] = computeEllipsePosition(semiMajorAxis, eccentricity, theta);
    points.push([x, y, z]);
  }
  return points;
}
