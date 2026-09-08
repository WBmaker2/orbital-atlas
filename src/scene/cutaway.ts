import * as THREE from 'three'
import type { CelestialBodyData } from '../data/types'

export function createCutawayGroup(planet: CelestialBodyData): THREE.Group {
  const group = new THREE.Group()
  group.rotation.y = Math.PI / 2 - 0.24
  const layers = [...planet.layers].reverse()
  layers.forEach((layer, index) => {
    const radius = 0.94 - index * 0.17
    const geometry = new THREE.SphereGeometry(radius, 36, 24, -Math.PI / 2, Math.PI, 0, Math.PI)
    const material = new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: true,
    })
    const shell = new THREE.Mesh(geometry, material)
    shell.position.x = index * 0.025
    shell.renderOrder = index
    group.add(shell)
    const innerRadius = index === layers.length - 1 ? 0 : Math.max(0.02, radius - 0.17)
    const faceGeometry = innerRadius === 0
      ? new THREE.CircleGeometry(radius, 48)
      : new THREE.RingGeometry(innerRadius, radius, 48)
    const face = new THREE.Mesh(faceGeometry, new THREE.MeshBasicMaterial({
      color: layer.color,
      transparent: false,
      opacity: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }))
    face.rotation.y = Math.PI / 2
    face.position.x = -0.025 - index * 0.018
    face.renderOrder = 10 + index
    group.add(face)
  })
  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.018, 8, 48, Math.PI),
    new THREE.MeshBasicMaterial({ color: '#f6dcc3', transparent: true, opacity: 0.65, depthWrite: false }),
  )
  seam.rotation.y = Math.PI / 2
  group.add(seam)
  group.userData.planetId = planet.id
  return group
}
