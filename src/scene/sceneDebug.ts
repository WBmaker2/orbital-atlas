import * as THREE from 'three'
import type { TrailBuffer } from './trails'

export function updateSceneDebug(
  mount: HTMLElement,
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  selectedPosition: THREE.Vector3 | undefined,
  selectedRadius: number,
  transitionActive: boolean,
  following: boolean,
  trails: Iterable<TrailBuffer>,
  mode: string,
  scale: string,
  height: number,
): void {
  const trailList = [...trails]
  let selectedProjectedRadiusPx = 0
  if (selectedPosition && selectedRadius > 0) selectedProjectedRadiusPx = selectedRadius / Math.max(camera.position.distanceTo(target), 1e-9) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * height / 2
  mount.dataset.transitionActive = String(transitionActive)
  mount.dataset.cameraDistance = camera.position.distanceTo(target).toFixed(6)
  mount.dataset.selectedRadius = selectedRadius.toFixed(6)
  mount.dataset.selectedProjectedRadiusPx = selectedProjectedRadiusPx.toFixed(3)
  mount.dataset.following = String(following)
  mount.dataset.trailVertices = String(trailList.reduce((sum, trail) => sum + trail.line.geometry.drawRange.count, 0))
  mount.dataset.trailsVisible = String(trailList.some((trail) => trail.line.visible))
  mount.dataset.view = mode
  mount.dataset.scale = scale
}
