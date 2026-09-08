import * as THREE from 'three'

export function disposeMaterial(material: THREE.Material): void {
  const candidate = material as THREE.Material & { map?: THREE.Texture; alphaMap?: THREE.Texture; emissiveMap?: THREE.Texture }
  candidate.map?.dispose()
  candidate.alphaMap?.dispose()
  candidate.emissiveMap?.dispose()
  material.dispose()
}

export function disposeScene(scene: THREE.Scene): void {
  scene.traverse((object) => {
    const drawable = object as THREE.Mesh | THREE.Line | THREE.Points | THREE.Sprite
    if ('geometry' in drawable && drawable.geometry) drawable.geometry.dispose()
    if ('material' in drawable && drawable.material) {
      if (Array.isArray(drawable.material)) drawable.material.forEach(disposeMaterial)
      else disposeMaterial(drawable.material)
    }
  })
}
