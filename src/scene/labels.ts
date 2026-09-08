import * as THREE from 'three'
import type { CelestialBodyData, CelestialBodyId } from '../data/types'

export interface PlanetLabel {
  id: CelestialBodyId
  element: HTMLButtonElement
}

export function createPlanetLabels(
  layer: HTMLElement,
  planets: CelestialBodyData[],
  onSelect: (id: CelestialBodyId) => void,
): Map<CelestialBodyId, PlanetLabel> {
  layer.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;'
  const labels = new Map<CelestialBodyId, PlanetLabel>()
  planets.forEach((planet) => {
    const element = document.createElement('button')
    element.type = 'button'
    element.textContent = planet.name
    element.setAttribute('aria-label', `${planet.name} 확대`)
    element.style.cssText = [
      'position:absolute', 'transform:translate(-50%,-145%)', 'padding:4px 7px',
      'border:1px solid rgba(214,226,239,.24)', 'border-radius:999px',
      'background:rgba(10,16,28,.72)', 'color:#d7e1ec', 'font:10px "DM Mono",monospace',
      'letter-spacing:.04em', 'white-space:nowrap', 'pointer-events:auto', 'cursor:pointer',
      'transition:opacity .22s ease, border-color .22s ease, color .22s ease',
    ].join(';')
    element.addEventListener('click', () => onSelect(planet.id))
    layer.appendChild(element)
    labels.set(planet.id, { id: planet.id, element })
  })
  return labels
}

export function updatePlanetLabels(
  labels: Map<CelestialBodyId, PlanetLabel>,
  positions: Map<CelestialBodyId, THREE.Vector3>,
  camera: THREE.Camera,
  width: number,
  height: number,
  visible: boolean,
  selected: CelestialBodyId,
  opacity: number,
): void {
  positions.forEach((position, id) => {
    const label = labels.get(id)
    if (!label) return
    const projected = position.clone().project(camera)
    const onScreen = projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 1.1 && Math.abs(projected.y) < 1.1
    label.element.hidden = !visible || !onScreen
    label.element.style.opacity = String(Math.max(0, opacity))
    label.element.style.borderColor = id === selected ? 'rgba(241,177,133,.72)' : 'rgba(214,226,239,.24)'
    label.element.style.color = id === selected ? '#ffd2b7' : '#d7e1ec'
    label.element.style.left = String((projected.x * 0.5 + 0.5) * width) + 'px'
    label.element.style.top = String((-projected.y * 0.5 + 0.5) * height) + 'px'
  })
}
