import * as THREE from 'three'
import type { PlanetData } from '../data/types'
import { stateFromElements } from '../physics/orbitMath'
import { orbitPositionToWorld, type ScaleMode } from './visualScale'

export function buildOrbitPoints(planet: PlanetData, mode: ScaleMode, segments = 180): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  for (let index = 0; index <= segments; index += 1) {
    const state = stateFromElements(planet.id, planet.orbitalElements, planet.orbitalPeriodDays * index / segments)
    const position = orbitPositionToWorld(state.position, mode)
    points.push(new THREE.Vector3(position.x, position.y, position.z))
  }
  return points
}

export function createOrbitGuide(planet: PlanetData, mode: ScaleMode): THREE.Line {
  const geometry = new THREE.BufferGeometry().setFromPoints(buildOrbitPoints(planet, mode))
  const material = new THREE.LineBasicMaterial({
    color: '#93a0b5',
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })
  const line = new THREE.Line(geometry, material)
  line.userData.planetId = planet.id
  return line
}

export function updateOrbitGuide(line: THREE.Line, planet: PlanetData, mode: ScaleMode): void {
  line.geometry.dispose()
  line.geometry = new THREE.BufferGeometry().setFromPoints(buildOrbitPoints(planet, mode))
}
