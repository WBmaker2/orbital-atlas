import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { PLANETS } from '../data/planets'
import { clearTrailBuffer, createTrailBuffer, updateTrailBuffer } from './trails'

describe('trail buffers', () => {
  it('keeps draw range and attributes correct across append, clamp, clear and reuse', () => {
    const trail = createTrailBuffer(PLANETS[0], 3)
    const position = trail.line.geometry.getAttribute('position') as THREE.BufferAttribute
    expect(trail.line.geometry.drawRange).toMatchObject({ start: 0, count: 0 })
    expect(trail.points).toHaveLength(0)

    trail.points.push(new THREE.Vector3(1, 2, 3))
    updateTrailBuffer(trail)
    expect(trail.line.geometry.drawRange).toMatchObject({ start: 0, count: 1 })
    expect([position.getX(0), position.getY(0), position.getZ(0)]).toEqual([1, 2, 3])

    trail.points.push(new THREE.Vector3(4, 5, 6), new THREE.Vector3(7, 8, 9), new THREE.Vector3(10, 11, 12))
    updateTrailBuffer(trail)
    expect(position.count).toBe(3)
    expect(trail.points).toHaveLength(4)
    expect(trail.line.geometry.drawRange).toMatchObject({ start: 0, count: 3 })
    expect([position.getX(1), position.getY(1), position.getZ(1)]).toEqual([4, 5, 6])
    expect([position.getX(2), position.getY(2), position.getZ(2)]).toEqual([7, 8, 9])

    clearTrailBuffer(trail)
    expect(trail.points).toHaveLength(0)
    expect(trail.line.geometry.drawRange).toMatchObject({ start: 0, count: 0 })

    trail.points.push(new THREE.Vector3(-1, -2, -3), new THREE.Vector3(-4, -5, -6))
    updateTrailBuffer(trail)
    expect(trail.line.geometry.drawRange).toMatchObject({ start: 0, count: 2 })
    expect([position.getX(0), position.getY(0), position.getZ(0)]).toEqual([-1, -2, -3])
    expect([position.getX(1), position.getY(1), position.getZ(1)]).toEqual([-4, -5, -6])
  })
})
