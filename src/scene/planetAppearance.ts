import * as THREE from 'three'
import type { CelestialBodyData, CelestialBodyId, PlanetData, PlanetId } from '../data/types'
import { PLANETS } from '../data/planets'
import { proceduralTexture } from './materials'
import { assetPath } from './assetPath'

export type PlanetTextureState = 'loading' | 'loaded' | 'error'

export const ASSET_TEXTURE_IDS = new Set<PlanetId>(PLANETS.map((planet) => planet.id))
export const SUN_TEXTURE_ID: CelestialBodyId = 'sun'
export const SATURN_RING_OUTER_RADIUS = 2.35
export const SATURN_RING_AXIS_INCLINATION_DEG = 26.7

export function configureSaturnMesh(mesh: THREE.Object3D): void {
  mesh.rotation.order = 'ZYX'
  mesh.rotation.z = THREE.MathUtils.degToRad(SATURN_RING_AXIS_INCLINATION_DEG)
}

export function configureSaturnRingGroup(group: THREE.Group): void {
  group.rotation.set(0, 0, 0)
  group.rotation.x = Math.PI / 2
  group.userData.ringStatus = 'radial-bands-cassini-division'
  group.userData.axisInclinationDeg = SATURN_RING_AXIS_INCLINATION_DEG
}

export interface PlanetAppearance {
  geometry: THREE.SphereGeometry
  material: THREE.MeshStandardMaterial
  fallback: THREE.CanvasTexture
}

export interface SunAppearance {
  geometry: THREE.SphereGeometry
  material: THREE.MeshBasicMaterial
  fallback: THREE.CanvasTexture
}

export function createPlanetAppearance(planet: PlanetData, seed: number): PlanetAppearance {
  const geometry = new THREE.SphereGeometry(1, 64, 40)
  const fallback = proceduralTexture(planet.color, seed)
  const material = new THREE.MeshStandardMaterial({
    map: fallback,
    color: '#ffffff',
    roughness: planet.type === 'terrestrial' ? 0.78 : 0.66,
    metalness: 0.02,
    transparent: true,
    emissive: '#15191f',
    emissiveIntensity: 0,
  })
  return { geometry, material, fallback }
}

export function createSunAppearance(): SunAppearance {
  const geometry = new THREE.SphereGeometry(1, 64, 40)
  const fallback = proceduralTexture('#f1a52f', 19)
  const material = new THREE.MeshBasicMaterial({
    map: fallback,
    color: '#ffffff',
    transparent: true,
    opacity: 1,
  })
  return { geometry, material, fallback }
}

export function loadPlanetTexture(
  loader: THREE.TextureLoader,
  planet: CelestialBodyData,
  material: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial,
  fallback: THREE.CanvasTexture,
  onState: (id: CelestialBodyId, state: PlanetTextureState) => void,
  onTexture: (texture: THREE.Texture) => void,
): void {
  onState(planet.id, 'loading')
  loader.load(assetPath(planet.texturePath), (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace
    material.map = texture
    material.color.set('#ffffff')
    material.needsUpdate = true
    onTexture(texture)
    fallback.dispose()
    onState(planet.id, 'loaded')
  }, undefined, () => onState(planet.id, 'error'))
}

function createRadialRingGeometry(innerRadius: number, outerRadius: number, segments = 160): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    positions.push(innerRadius * cos, innerRadius * sin, 0, outerRadius * cos, outerRadius * sin, 0)
    uvs.push(0, 0.5, 1, 0.5)
    if (index < segments) {
      const base = index * 2
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 8
  const context = canvas.getContext('2d')
  if (!context) return new THREE.CanvasTexture(canvas)
  context.clearRect(0, 0, canvas.width, canvas.height)
  const bands = [
    [0.00, 0.16, '#9e8664', 0.38],
    [0.16, 0.28, '#e2c58e', 0.72],
    [0.28, 0.39, '#c4a775', 0.62],
    [0.39, 0.52, '#eed9a4', 0.82],
    [0.52, 0.59, '#332e28', 0.02],
    [0.59, 0.78, '#d8bc87', 0.76],
    [0.78, 0.86, '#f0dba9', 0.86],
    [0.86, 0.91, '#8f7657', 0.32],
    [0.91, 0.955, '#e1c18a', 0.68],
    [0.955, 1.00, '#6e5d49', 0.2],
  ] as const
  bands.forEach(([start, end, color, alpha]) => {
    context.globalAlpha = alpha
    context.fillStyle = color
    context.fillRect(start * canvas.width, 0, (end - start) * canvas.width, canvas.height)
  })
  context.globalAlpha = 1
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.needsUpdate = true
  return texture
}

export function createSaturnRing(): { group: THREE.Group; texture: THREE.Texture } {
  const texture = createSaturnRingTexture()
  const ring = new THREE.Mesh(
    createRadialRingGeometry(1.34, SATURN_RING_OUTER_RADIUS),
    new THREE.MeshBasicMaterial({
      map: texture,
      color: '#fff7dd',
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      alphaTest: 0.015,
    }),
  )
  const group = new THREE.Group()
  configureSaturnRingGroup(group)
  // The ring normal is the mesh's local Y axis; ZYX keeps Saturn's fixed tilt ahead of Y spin.
  group.add(ring)
  return { group, texture }
}
