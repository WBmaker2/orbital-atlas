import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { configureSaturnMesh, configureSaturnRingGroup } from './planetAppearance'

describe('Saturn ring geometry', () => {
  it('keeps the ring world normal fixed while Saturn spins', () => {
    const mesh = new THREE.Object3D()
    const ringGroup = new THREE.Group()
    configureSaturnMesh(mesh)
    configureSaturnRingGroup(ringGroup)
    mesh.add(ringGroup)

    const worldNormal = (spinRadians: number) => {
      mesh.rotation.y = spinRadians
      mesh.updateMatrixWorld(true)
      return new THREE.Vector3(0, 0, 1).applyQuaternion(ringGroup.getWorldQuaternion(new THREE.Quaternion())).normalize()
    }
    const initial = worldNormal(0)
    const spun = worldNormal(1)

    expect(initial.distanceTo(spun)).toBeLessThan(1e-10)
  })
})
