import * as THREE from 'three'
import type { PlanetData } from '../data/types'

export interface TrailBuffer {
  line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>
  points: THREE.Vector3[]
  capacity: number
}

export function createTrailBuffer(planet: PlanetData, capacity = 260): TrailBuffer {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(capacity * 3), 3))
  geometry.setDrawRange(0, 0)
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0)
  const material = new THREE.LineBasicMaterial({ color: planet.accent, transparent: true, opacity: 0.48, depthWrite: false })
  const line = new THREE.Line(geometry, material)
  line.frustumCulled = false
  return { line, points: [], capacity }
}

export function updateTrailBuffer(buffer: TrailBuffer): void {
  const attribute = buffer.line.geometry.getAttribute('position') as THREE.BufferAttribute
  const count = Math.min(buffer.points.length, buffer.capacity)
  for (let index = 0; index < count; index += 1) {
    const point = buffer.points[index]
    attribute.setXYZ(index, point.x, point.y, point.z)
  }
  attribute.needsUpdate = true
  buffer.line.geometry.setDrawRange(0, count)
  buffer.line.geometry.computeBoundingSphere()
}

export function clearTrailBuffer(buffer: TrailBuffer): void {
  buffer.points.splice(0, buffer.points.length)
  buffer.line.geometry.setDrawRange(0, 0)
  const attribute = buffer.line.geometry.getAttribute('position') as THREE.BufferAttribute
  attribute.needsUpdate = true
  buffer.line.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0)
}
