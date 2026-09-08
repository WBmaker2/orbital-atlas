import * as THREE from 'three'

export function proceduralTexture(color: string, seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const context = canvas.getContext('2d')
  if (!context) return new THREE.CanvasTexture(canvas)
  context.fillStyle = color
  context.fillRect(0, 0, canvas.width, canvas.height)
  for (let index = 0; index < 95; index += 1) {
    const x = (index * 83 + seed * 31) % canvas.width
    const y = (index * 47 + seed * 17) % canvas.height
    const width = 18 + ((index * seed) % 54)
    context.globalAlpha = 0.1 + (index % 5) * 0.025
    context.fillStyle = index % 3 === 0 ? '#fff4d5' : '#1b2435'
    context.beginPath()
    context.ellipse(x, y, width, 8 + (index % 7) * 2, 0, 0, Math.PI * 2)
    context.fill()
  }
  context.globalAlpha = 1
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function setGroupOpacity(root: THREE.Object3D, opacity: number): void {
  root.traverse((object) => {
    const drawable = object as THREE.Mesh | THREE.Line | THREE.Points | THREE.Sprite
    if (!('material' in drawable) || !drawable.material) return
    const materials = Array.isArray(drawable.material) ? drawable.material : [drawable.material]
    materials.forEach((material) => {
      if (typeof material.userData.baseOpacity !== 'number') material.userData.baseOpacity = material.opacity
      material.transparent = true
      material.opacity = (material.userData.baseOpacity as number) * opacity
    })
  })
}
