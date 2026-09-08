import type { BodyState, OrbitalElements, Vector3Like } from '../data/types'

export const GAUSSIAN_GRAVITATIONAL_CONSTANT = 0.01720209895
export const SOLAR_MU_AU3_PER_DAY2 = GAUSSIAN_GRAVITATIONAL_CONSTANT ** 2
export const J2000_JULIAN_DATE = 2451545.0

const degToRad = (value: number) => value * Math.PI / 180

const add = (a: Vector3Like, b: Vector3Like): Vector3Like => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z })
const scale = (a: Vector3Like, amount: number): Vector3Like => ({ x: a.x * amount, y: a.y * amount, z: a.z * amount })
const magnitude = (a: Vector3Like) => Math.hypot(a.x, a.y, a.z)

export function solveKepler(meanAnomaly: number, eccentricity: number): number {
  let eccentricAnomaly = eccentricity < 0.8 ? meanAnomaly : Math.PI
  for (let iteration = 0; iteration < 12; iteration += 1) {
    const delta = (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly)
      / (1 - eccentricity * Math.cos(eccentricAnomaly))
    eccentricAnomaly -= delta
    if (Math.abs(delta) < 1e-12) break
  }
  return eccentricAnomaly
}

function rotateOrbitalPlane(vector: Vector3Like, elements: OrbitalElements): Vector3Like {
  const inclination = degToRad(elements.inclinationDeg)
  const node = degToRad(elements.longitudeOfAscendingNodeDeg)
  const periapsis = degToRad(elements.longitudeOfPeriapsisDeg - elements.longitudeOfAscendingNodeDeg)
  const cosP = Math.cos(periapsis)
  const sinP = Math.sin(periapsis)
  const x1 = vector.x * cosP - vector.y * sinP
  const y1 = vector.x * sinP + vector.y * cosP
  const z1 = vector.z
  const cosI = Math.cos(inclination)
  const sinI = Math.sin(inclination)
  const x2 = x1
  const y2 = y1 * cosI - z1 * sinI
  const z2 = y1 * sinI + z1 * cosI
  const cosN = Math.cos(node)
  const sinN = Math.sin(node)
  return { x: x2 * cosN - y2 * sinN, y: x2 * sinN + y2 * cosN, z: z2 }
}

export function stateFromElements(id: BodyState['id'], elements: OrbitalElements, daysSinceJ2000 = 0): BodyState {
  const meanAnomalyAtEpoch = degToRad(elements.meanLongitudeDeg - elements.longitudeOfPeriapsisDeg)
  const meanMotion = GAUSSIAN_GRAVITATIONAL_CONSTANT / elements.semiMajorAxisAu ** 1.5
  const meanAnomaly = meanAnomalyAtEpoch + meanMotion * daysSinceJ2000
  const eccentricAnomaly = solveKepler(meanAnomaly, elements.eccentricity)
  const cosE = Math.cos(eccentricAnomaly)
  const sinE = Math.sin(eccentricAnomaly)
  const sqrtOneMinusE2 = Math.sqrt(1 - elements.eccentricity ** 2)
  const orbitalPosition = {
    x: elements.semiMajorAxisAu * (cosE - elements.eccentricity),
    y: elements.semiMajorAxisAu * sqrtOneMinusE2 * sinE,
    z: 0,
  }
  const radius = 1 - elements.eccentricity * cosE
  const orbitalVelocity = {
    x: -meanMotion * elements.semiMajorAxisAu * sinE / radius,
    y: meanMotion * elements.semiMajorAxisAu * sqrtOneMinusE2 * cosE / radius,
    z: 0,
  }
  return {
    id,
    position: rotateOrbitalPlane(orbitalPosition, elements),
    velocity: rotateOrbitalPlane(orbitalVelocity, elements),
  }
}

export function accelerationAt(position: Vector3Like): Vector3Like {
  const radius = magnitude(position)
  const factor = -SOLAR_MU_AU3_PER_DAY2 / Math.max(radius ** 3, 1e-12)
  return scale(position, factor)
}

export function specificOrbitalEnergy(state: BodyState): number {
  const speedSquared = state.velocity.x ** 2 + state.velocity.y ** 2 + state.velocity.z ** 2
  return 0.5 * speedSquared - SOLAR_MU_AU3_PER_DAY2 / magnitude(state.position)
}

export function distance(a: Vector3Like, b: Vector3Like = { x: 0, y: 0, z: 0 }): number {
  return magnitude({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z })
}

export function velocityVerletStep(state: BodyState, stepDays: number): BodyState {
  const firstAcceleration = accelerationAt(state.position)
  const halfVelocity = add(state.velocity, scale(firstAcceleration, stepDays / 2))
  const nextPosition = add(state.position, scale(halfVelocity, stepDays))
  const secondAcceleration = accelerationAt(nextPosition)
  const nextVelocity = add(halfVelocity, scale(secondAcceleration, stepDays / 2))
  return { id: state.id, position: nextPosition, velocity: nextVelocity }
}
