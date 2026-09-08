import type { Vector3Like } from '../data/types'

export type ScaleMode = 'illustrative' | 'true'

export const AU_TO_WORLD = 2.65
export const KILOMETERS_PER_AU = 149597870.7
export const TRUE_RADIUS_SCALE = AU_TO_WORLD / KILOMETERS_PER_AU
export const ILLUSTRATIVE_SUN_RADIUS = 1.65
export const ILLUSTRATIVE_MIN_ORBIT_AU = 1.6
export const SUN_RADIUS_KM = 695700

const illustrativeDistanceAu = (physicalDistanceAu: number) =>
  ILLUSTRATIVE_MIN_ORBIT_AU + 2.55 * Math.pow(Math.max(physicalDistanceAu, 0.08), 0.58)

/**
 * Apply the display scale to a physical position. In true mode the vector is
 * linear in AU. Illustrative mode keeps the orbital direction and phase while
 * opening up the crowded inner system and compressing the outer system.
 */
export function orbitPositionToWorld(position: Vector3Like, mode: ScaleMode = 'illustrative'): Vector3Like {
  const physicalDistance = Math.hypot(position.x, position.y, position.z)
  if (physicalDistance < 1e-9) return { x: 0, y: 0, z: 0 }
  const displayDistanceAu = mode === 'true' ? physicalDistance : illustrativeDistanceAu(physicalDistance)
  const scale = AU_TO_WORLD * displayDistanceAu / physicalDistance
  return { x: position.x * scale, y: position.z * scale, z: position.y * scale }
}

export function radiusToWorld(radiusKm: number, mode: ScaleMode, sun = false): number {
  if (mode === 'true') return radiusKm * TRUE_RADIUS_SCALE
  if (sun) return ILLUSTRATIVE_SUN_RADIUS
  return 0.34 * Math.pow(radiusKm / 6371, 0.38)
}

export function markerRadiusFor(mode: ScaleMode, bodyRadius: number): number {
  return mode === 'true' ? Math.max(0.34, bodyRadius * 18) : Math.max(bodyRadius * 1.8, 0.62)
}
