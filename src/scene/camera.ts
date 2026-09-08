import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { CelestialBodyData } from '../data/types'
import { radiusToWorld, type ScaleMode } from './visualScale'

const SATURN_RING_EXTENT_MULTIPLIER = 2.4

export function focusViewConfig(planet: CelestialBodyData, mode: ScaleMode, currentDistance: number, cutaway = false) {
  const physicalRadius = radiusToWorld(planet.radiusKm, mode, planet.id === 'sun')
  const radius = cutaway
    ? mode === 'true' ? 0.7 : Math.max(1.8, physicalRadius * 2.7)
    : physicalRadius
  const visualExtent = planet.id === 'saturn' && !cutaway ? Math.max(radius, radius * SATURN_RING_EXTENT_MULTIPLIER) : radius
  const distance = cutaway && planet.id === 'sun'
    ? radius * 5
    : mode === 'true'
    ? Math.max(visualExtent * 1.35, Math.min(visualExtent * 5, 0.75))
    : Math.max(1.5, Math.min(visualExtent * 5, Math.max(7.5, currentDistance * 0.38)))
  return {
    distance,
    near: Math.max(visualExtent * 0.01, 1e-7),
    minDistance: Math.max(visualExtent * 1.3, mode === 'true' ? 1e-7 : 0.06),
  }
}

export function prepareFocusCamera(camera: THREE.PerspectiveCamera, controls: OrbitControls, config: ReturnType<typeof focusViewConfig>): void {
  camera.near = config.near
  camera.updateProjectionMatrix()
  controls.minDistance = config.minDistance
}

export function resetCameraRange(camera: THREE.PerspectiveCamera, controls: OrbitControls): void {
  camera.near = 0.0001
  camera.updateProjectionMatrix()
  controls.minDistance = 0.06
}
