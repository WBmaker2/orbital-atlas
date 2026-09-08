import * as THREE from 'three'

export interface GalaxyField {
  group: THREE.Group
  stars: THREE.Points
  backdrop: THREE.Sprite
  starMaterial: THREE.PointsMaterial
  backdropMaterial: THREE.SpriteMaterial
}

function seeded(index: number, salt: number): number {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
  return value - Math.floor(value)
}

export function createGalaxyField(texture: THREE.Texture): GalaxyField {
  const group = new THREE.Group()
  const positions = new Float32Array(4200 * 3)
  const colors = new Float32Array(4200 * 3)
  const color = new THREE.Color()

  for (let index = 0; index < 4200; index += 1) {
    const arm = index % 5
    const radius = Math.pow(seeded(index, 1.4), 0.58) * 58 + 2
    const armAngle = arm * (Math.PI * 2 / 5) + radius * 0.115
    const spread = (seeded(index, 3.1) - 0.5) * (0.22 + radius * 0.012)
    const angle = armAngle + spread
    const thickness = (seeded(index, 5.7) - 0.5) * (1.8 + radius * 0.03)
    positions[index * 3] = Math.cos(angle) * radius
    positions[index * 3 + 1] = thickness * 0.46
    positions[index * 3 + 2] = Math.sin(angle) * radius
    const warm = seeded(index, 7.9)
    color.setHSL(warm > 0.84 ? 0.09 : warm > 0.45 ? 0.58 : 0.7, 0.36 + warm * 0.3, 0.55 + warm * 0.38)
    colors[index * 3] = color.r
    colors[index * 3 + 1] = color.g
    colors[index * 3 + 2] = color.b
  }

  const starGeometry = new THREE.BufferGeometry()
  starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const starMaterial = new THREE.PointsMaterial({
    size: 0.42,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const stars = new THREE.Points(starGeometry, starMaterial)
  stars.rotation.x = -0.12

  const backdropMaterial = new THREE.SpriteMaterial({
    map: texture,
    color: '#b4bdd6',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const backdrop = new THREE.Sprite(backdropMaterial)
  backdrop.scale.set(170, 95, 1)
  backdrop.position.set(0, 3, -78)
  group.add(backdrop, stars)
  return { group, stars, backdrop, starMaterial, backdropMaterial }
}

export function createProceduralGalaxyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 576
  const context = canvas.getContext('2d')
  if (!context) return new THREE.CanvasTexture(canvas)
  context.fillStyle = '#080d18'
  context.fillRect(0, 0, canvas.width, canvas.height)
  const center = { x: canvas.width * 0.51, y: canvas.height * 0.5 }
  const glow = context.createRadialGradient(center.x, center.y, 10, center.x, center.y, 245)
  glow.addColorStop(0, 'rgba(255, 199, 113, .85)')
  glow.addColorStop(0.16, 'rgba(222, 136, 103, .34)')
  glow.addColorStop(0.56, 'rgba(85, 103, 189, .15)')
  glow.addColorStop(1, 'rgba(8, 13, 24, 0)')
  context.fillStyle = glow
  context.fillRect(0, 0, canvas.width, canvas.height)
  for (let index = 0; index < 170; index += 1) {
    const angle = index * 0.37
    const radius = 22 + index * 1.14
    const x = center.x + Math.cos(angle) * radius * 1.7
    const y = center.y + Math.sin(angle) * radius * 0.48
    context.fillStyle = index % 4 === 0 ? 'rgba(245, 205, 151, .34)' : 'rgba(119, 152, 236, .22)'
    context.beginPath()
    context.ellipse(x, y, 46 - index * 0.16, 4 + (index % 5), angle, 0, Math.PI * 2)
    context.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
