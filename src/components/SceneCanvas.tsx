import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { CelestialBodyData, CelestialBodyId, PlanetId, ViewMode } from '../data/types'
import { PLANETS } from '../data/planets'
import { SUN_DATA } from '../data/sun'
import type { SimulationSnapshot } from '../physics/simulation'
import { focusViewConfig, prepareFocusCamera, resetCameraRange } from '../scene/camera'
import { createCutawayGroup } from '../scene/cutaway'
import { createGalaxyField, createProceduralGalaxyTexture } from '../scene/galaxy'
import { createPlanetLabels, updatePlanetLabels } from '../scene/labels'
import { createOrbitGuide, updateOrbitGuide } from '../scene/orbitGuides'
import { setGroupOpacity } from '../scene/materials'
import { ASSET_TEXTURE_IDS, configureSaturnMesh, createPlanetAppearance, createSaturnRing, createSunAppearance, loadPlanetTexture, SATURN_RING_AXIS_INCLINATION_DEG, SATURN_RING_OUTER_RADIUS, SUN_TEXTURE_ID, type PlanetTextureState } from '../scene/planetAppearance'
import { disposeScene } from '../scene/resources'
import { updateSceneDebug } from '../scene/sceneDebug'
import { clearTrailBuffer, createTrailBuffer, updateTrailBuffer, type TrailBuffer } from '../scene/trails'
import { markerRadiusFor, orbitPositionToWorld, radiusToWorld, SUN_RADIUS_KM, type ScaleMode } from '../scene/visualScale'
import { assetPath } from '../scene/assetPath'
interface SceneCanvasProps {
  snapshot: SimulationSnapshot
  selectedBody: CelestialBodyId
  viewMode: ViewMode
  scaleMode: ScaleMode
  showTrails: boolean
  focusNonce: number
  cutaway?: boolean
  overviewNonce?: number
  onSelectBody: (id: CelestialBodyId) => void
  onWebglUnavailable: () => void
}
type BodyMesh = THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial> & { userData: { celestialBodyId?: CelestialBodyId } }
type PlanetMesh = THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial> & { userData: { celestialBodyId?: CelestialBodyId } }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const smoothStep = (value: number) => value * value * (3 - 2 * value)
export function SceneCanvas({
  snapshot,
  selectedBody,
  viewMode,
  scaleMode,
  showTrails,
  focusNonce,
  cutaway = false,
  overviewNonce = 0,
  onSelectBody,
  onWebglUnavailable,
}: SceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const snapshotRef = useRef(snapshot)
  const selectedRef = useRef(selectedBody)
  const modeRef = useRef(viewMode)
  const scaleRef = useRef(scaleMode)
  const trailsRef = useRef(showTrails)
  const focusRef = useRef(focusNonce)
  const cutawayRef = useRef(cutaway)
  const overviewRef = useRef(overviewNonce)
  const selectRef = useRef(onSelectBody)
  useEffect(() => { snapshotRef.current = snapshot }, [snapshot])
  useEffect(() => { selectedRef.current = selectedBody }, [selectedBody])
  useEffect(() => { modeRef.current = viewMode }, [viewMode])
  useEffect(() => { scaleRef.current = scaleMode }, [scaleMode])
  useEffect(() => { trailsRef.current = showTrails }, [showTrails])
  useEffect(() => { focusRef.current = focusNonce }, [focusNonce])
  useEffect(() => { cutawayRef.current = cutaway }, [cutaway])
  useEffect(() => { overviewRef.current = overviewNonce }, [overviewNonce])
  useEffect(() => { selectRef.current = onSelectBody }, [onSelectBody])
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch {
      onWebglUnavailable()
      return
    }
    mount.style.minWidth = '0'
    mount.style.minHeight = '0'
    mount.style.width = '100%'
    mount.style.height = '100%'
    mount.style.overflow = 'hidden'
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor('#080d18', 1)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(43, 1, 0.0001, 500)
    camera.position.set(0, 26, 82)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.065
    controls.minDistance = 0.06
    controls.maxDistance = 240
    controls.target.set(0, 0, 0)

    const systemGroup = new THREE.Group()
    const galaxyTexture = createProceduralGalaxyTexture()
    const galaxy = createGalaxyField(galaxyTexture)
    const loader = new THREE.TextureLoader()
    const loadedTextures: THREE.Texture[] = []
    loader.load(assetPath('/assets/galaxy.jpg'), (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      galaxy.backdropMaterial.map = texture
      galaxy.backdropMaterial.needsUpdate = true
      galaxyTexture.dispose()
      loadedTextures.push(texture)
    }, undefined, () => undefined)
    scene.add(galaxy.group, systemGroup)
    systemGroup.add(new THREE.AmbientLight('#a9b8cc', 1.45))
    const sunLight = new THREE.PointLight('#ffe0a4', 2600, 0, 1.8)
    systemGroup.add(sunLight)
    const sunAppearance = createSunAppearance()
    const sun = new THREE.Mesh(sunAppearance.geometry, sunAppearance.material) as BodyMesh
    sun.userData.celestialBodyId = SUN_TEXTURE_ID
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 20),
      new THREE.MeshBasicMaterial({ color: '#ff9d4f', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false, depthTest: true }),
    )
    systemGroup.add(sunHalo)
    const celestialBodies: CelestialBodyData[] = [SUN_DATA, ...PLANETS]
    const planetMeshes = new Map<PlanetId, PlanetMesh>()
    const trailBuffers = new Map<PlanetId, TrailBuffer>()
    const orbitLines = new Map<PlanetId, THREE.Line>()
    const selectionMarkers = new Map<CelestialBodyId, THREE.Mesh>()
    const cutawayGroups = new Map<CelestialBodyId, THREE.Group>()
    const physicalPositions = new Map<CelestialBodyId, THREE.Vector3>()
    const textureStates = new Map<CelestialBodyId, PlanetTextureState>()
    const updateTextureState = (id: CelestialBodyId, state: PlanetTextureState) => {
      textureStates.set(id, state)
      if (import.meta.env.DEV) {
        mount.dataset.planetTextureStates = JSON.stringify([...textureStates.entries()].map(([bodyId, status]) => ({ id: bodyId, loaded: status === 'loaded', error: status === 'error', status })))
        if (id === SUN_DATA.id) mount.dataset.sunTextureState = state
      }
    }
    const labelsLayer = document.createElement('div')
    labelsLayer.setAttribute('aria-hidden', 'true')
    mount.appendChild(labelsLayer)
    const labels = createPlanetLabels(labelsLayer, celestialBodies, (id) => selectRef.current(id))
    PLANETS.forEach((planet, index) => {
      const { geometry, material, fallback } = createPlanetAppearance(planet, index + 3)
      const mesh = new THREE.Mesh(geometry, material) as PlanetMesh
      mesh.userData.celestialBodyId = planet.id
      if (planet.id === 'saturn') configureSaturnMesh(mesh)
      planetMeshes.set(planet.id, mesh)
      systemGroup.add(mesh)
      if (planet.id === 'saturn') {
        const ring = createSaturnRing()
        mesh.add(ring.group)
        loadedTextures.push(ring.texture)
        if (import.meta.env.DEV) {
          mount.dataset.ringStatus = String(ring.group.userData.ringStatus)
          mount.dataset.ringAxis = `local-equator;inclination-deg=${SATURN_RING_AXIS_INCLINATION_DEG};outer-radius=${SATURN_RING_OUTER_RADIUS}`
        }
      }
      if (ASSET_TEXTURE_IDS.has(planet.id)) {
        loadPlanetTexture(loader, planet, material, fallback, updateTextureState, (texture) => loadedTextures.push(texture))
      }
      const trail = createTrailBuffer(planet)
      trailBuffers.set(planet.id, trail)
      systemGroup.add(trail.line)

      const orbit = createOrbitGuide(planet, scaleMode)
      orbitLines.set(planet.id, orbit)
      systemGroup.add(orbit)
      const marker = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.035, 10, 40),
        new THREE.MeshBasicMaterial({ color: planet.accent, transparent: true, opacity: 0.95, depthWrite: false }),
      )
      marker.rotation.x = Math.PI / 2
      marker.visible = false
      selectionMarkers.set(planet.id, marker)
      systemGroup.add(marker)

      const cutawayModel = createCutawayGroup(planet)
      cutawayModel.visible = false
      cutawayGroups.set(planet.id, cutawayModel)
      systemGroup.add(cutawayModel)
    })

    systemGroup.add(sun)
    loadPlanetTexture(loader, SUN_DATA, sunAppearance.material, sunAppearance.fallback, updateTextureState, (texture) => loadedTextures.push(texture))
    const sunMarker = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.035, 10, 40),
      new THREE.MeshBasicMaterial({ color: SUN_DATA.accent, transparent: true, opacity: 0.95, depthWrite: false }),
    )
    sunMarker.rotation.x = Math.PI / 2
    sunMarker.visible = false
    selectionMarkers.set(SUN_DATA.id, sunMarker)
    systemGroup.add(sunMarker)
    const sunCutaway = createCutawayGroup(SUN_DATA)
    sunCutaway.visible = false
    cutawayGroups.set(SUN_DATA.id, sunCutaway)
    systemGroup.add(sunCutaway)
    let width = 1
    let height = 1
    const resize = () => {
      width = mount.clientWidth || 1
      height = mount.clientHeight || 1
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let pointerDown: { x: number; y: number } | null = null
    let dragging = false
    const handlePointerDown = (event: PointerEvent) => {
      pointerDown = { x: event.clientX, y: event.clientY }
      dragging = false
    }
    const handlePointerMove = (event: PointerEvent) => {
      if (!pointerDown) return
      if (Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 7) dragging = true
    }
    const handlePointerUp = (event: PointerEvent) => {
      const start = pointerDown
      pointerDown = null
      if (!start || dragging || modeRef.current !== 'system') return
      const bounds = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
      pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const visibleMeshes = [sun, ...planetMeshes.values()].filter((mesh) => mesh.visible)
      const intersection = raycaster.intersectObjects(visibleMeshes, false)[0]
      const id = intersection?.object.userData.celestialBodyId as CelestialBodyId | undefined
      if (id) selectRef.current(id)
    }
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)
    renderer.domElement.addEventListener('pointercancel', handlePointerUp)

    type Transition = {
      elapsed: number
      duration: number
      startPosition: THREE.Vector3
      endPosition: THREE.Vector3
      startTarget: THREE.Vector3
      endTarget: THREE.Vector3
    }
    const offset = new THREE.Vector3(0, 18, 52)
    const bodyPosition = new THREE.Vector3()
    const lastFollowPosition = new THREE.Vector3()
    let transition: Transition | null = null
    let followingSelected = false
    let lastViewMode = viewMode
    let lastScaleMode = scaleMode
    let lastSelected = selectedBody
    let lastFocusNonce = focusNonce
    let lastOverviewNonce = overviewNonce
    let lastCutaway = cutaway
    let systemBlend = viewMode === 'system' ? 1 : 0
    let lastTrailDay = snapshot.daysSinceJ2000
    let lastTime = performance.now()
    let animationFrame = 0
    let contextLost = false

    const getBodyPosition = (id: CelestialBodyId, mode = scaleRef.current): THREE.Vector3 => {
      if (id === 'sun') return new THREE.Vector3(0, 0, 0)
      const position = orbitPositionToWorld(snapshotRef.current.bodies[id].position, mode)
      return new THREE.Vector3(position.x, position.y, position.z)
    }
    const beginTransition = (target: THREE.Vector3, distance: number, follow: boolean) => {
      offset.copy(camera.position).sub(controls.target)
      if (offset.lengthSq() < 1e-8) offset.set(0, 0, 1)
      offset.normalize().multiplyScalar(distance)
      transition = {
        elapsed: 0,
        duration: 0.86,
        startPosition: camera.position.clone(),
        endPosition: target.clone().add(offset),
        startTarget: controls.target.clone(),
        endTarget: target.clone(),
      }
      followingSelected = follow
      controls.enabled = false
      lastFollowPosition.copy(target)
    }
    const focusSelected = () => {
      const target = getBodyPosition(selectedRef.current)
      const body = celestialBodies.find((candidate) => candidate.id === selectedRef.current)
      if (!body) return
      const currentDistance = camera.position.distanceTo(controls.target)
      const config = focusViewConfig(body, scaleRef.current, currentDistance, cutawayRef.current)
      prepareFocusCamera(camera, controls, config)
      beginTransition(target, config.distance, true)
    }
    const moveToSystemOverview = () => {
      resetCameraRange(camera, controls)
      beginTransition(new THREE.Vector3(0, 0, 0), scaleRef.current === 'true' ? 96 : 54, false)
    }
    const moveToGalaxy = () => {
      resetCameraRange(camera, controls)
      beginTransition(new THREE.Vector3(0, 0, 0), 112, false)
    }
    const clearTrails = () => trailBuffers.forEach(clearTrailBuffer)

    const handleContextLost = (event: Event) => {
      event.preventDefault()
      contextLost = true
      onWebglUnavailable()
    }
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false)

    const animate = (time: number) => {
      if (contextLost) return
      animationFrame = requestAnimationFrame(animate)
      const wallElapsed = Math.min((time - lastTime) / 1000, 1)
      const elapsed = Math.min(wallElapsed, 0.1)
      lastTime = time
      const current = snapshotRef.current
      const mode = modeRef.current
      const activeScale = scaleRef.current

      if (mode !== lastViewMode) {
        lastViewMode = mode
        if (mode === 'galaxy') moveToGalaxy()
        else if (selectedRef.current !== lastSelected) focusSelected()
        else moveToSystemOverview()
      }
      if (activeScale !== lastScaleMode) {
        lastScaleMode = activeScale
        orbitLines.forEach((line, id) => {
          const planet = PLANETS.find((candidate) => candidate.id === id)
          if (planet) updateOrbitGuide(line, planet, activeScale)
        })
        clearTrails()
        if (mode === 'system') focusSelected()
      }
      if (selectedRef.current !== lastSelected) {
        lastSelected = selectedRef.current
        if (mode === 'system') focusSelected()
      }
      if (focusRef.current !== lastFocusNonce) {
        lastFocusNonce = focusRef.current
        if (mode === 'system') focusSelected()
      }
      if (cutawayRef.current !== lastCutaway) {
        lastCutaway = cutawayRef.current
        if (mode === 'system') focusSelected()
      }
      if (overviewRef.current !== lastOverviewNonce) {
        lastOverviewNonce = overviewRef.current
        if (mode === 'system') moveToSystemOverview()
      }

      const targetBlend = mode === 'system' ? 1 : 0
      systemBlend += (targetBlend - systemBlend) * (1 - Math.exp(-elapsed * 4.6))
      const galaxyBlend = 1 - systemBlend
      galaxy.starMaterial.opacity = 0.84 * galaxyBlend
      galaxy.backdropMaterial.opacity = 0.78 * galaxyBlend
      setGroupOpacity(systemGroup, systemBlend)

      if (current.daysSinceJ2000 < lastTrailDay - 0.001) clearTrails()
      lastTrailDay = current.daysSinceJ2000

      PLANETS.forEach((planet) => {
        const mesh = planetMeshes.get(planet.id)
        if (!mesh) return
        const position = orbitPositionToWorld(current.bodies[planet.id].position, activeScale)
        bodyPosition.set(position.x, position.y, position.z)
        physicalPositions.set(planet.id, bodyPosition.clone())
        mesh.position.copy(bodyPosition)
        const physicalRadius = radiusToWorld(planet.radiusKm, activeScale)
        mesh.scale.setScalar(physicalRadius)
        mesh.rotation.y += elapsed * (planet.siderealPeriodDays < 0 ? -0.12 : 0.2)
        const isCutaway = cutawayRef.current && planet.id === selectedRef.current && mode === 'system'
        mesh.visible = systemBlend > 0.01 && !isCutaway
        mesh.material.emissive.set(planet.id === selectedRef.current ? '#15191f' : '#000000')
        mesh.material.emissiveIntensity = planet.id === selectedRef.current ? 0.04 : 0

        const trail = trailBuffers.get(planet.id)
        if (trail) {
          const previous = trail.points[trail.points.length - 1]
          if (!previous || previous.distanceTo(bodyPosition) > 0.025) trail.points.push(bodyPosition.clone())
          if (trail.points.length > trail.capacity) trail.points.shift()
          updateTrailBuffer(trail)
          trail.line.visible = mode === 'system' && systemBlend > 0.16 && trailsRef.current
        }

        const marker = selectionMarkers.get(planet.id)
        if (marker) {
          marker.position.copy(bodyPosition)
          marker.scale.setScalar(markerRadiusFor(activeScale, physicalRadius))
          marker.visible = planet.id === selectedRef.current && mode === 'system' && systemBlend > 0.34 && !followingSelected
        }
        const cutawayModel = cutawayGroups.get(planet.id)
        if (cutawayModel) {
          cutawayModel.position.copy(bodyPosition)
          cutawayModel.scale.setScalar(activeScale === 'true' ? 0.7 : Math.max(1.8, physicalRadius * 2.7))
          cutawayModel.visible = Boolean(isCutaway) && systemBlend > 0.34
        }
      })
      const sunPosition = bodyPosition.set(0, 0, 0)
      physicalPositions.set(SUN_DATA.id, sunPosition.clone())
      const sunCutawayActive = cutawayRef.current && selectedRef.current === SUN_DATA.id && mode === 'system'
      const sunRadius = radiusToWorld(SUN_RADIUS_KM, activeScale, true)
      sun.position.copy(sunPosition)
      sun.scale.setScalar(sunRadius)
      sun.visible = systemBlend > 0.01 && !sunCutawayActive
      sun.rotation.y += elapsed * 0.05
      sunHalo.position.copy(sunPosition)
      sunHalo.scale.setScalar(sunRadius * 1.18)
      sunHalo.visible = systemBlend > 0.01 && !sunCutawayActive
      const marker = selectionMarkers.get(SUN_DATA.id)
      if (marker) {
        marker.position.copy(sunPosition)
        marker.scale.setScalar(markerRadiusFor(activeScale, sunRadius))
        marker.visible = selectedRef.current === SUN_DATA.id && mode === 'system' && systemBlend > 0.34 && !followingSelected
      }
      const cutawayModel = cutawayGroups.get(SUN_DATA.id)
      if (cutawayModel) {
        cutawayModel.position.copy(sunPosition)
        cutawayModel.scale.setScalar(activeScale === 'true' ? 0.7 : Math.max(1.8, sunRadius * 2.7))
        cutawayModel.visible = Boolean(sunCutawayActive) && systemBlend > 0.34
      }
      orbitLines.forEach((line) => { line.visible = mode === 'system' && systemBlend > 0.12 })

      if (followingSelected && mode === 'system' && !transition) {
        const currentSelected = physicalPositions.get(selectedRef.current)
        if (currentSelected) {
          const delta = currentSelected.clone().sub(lastFollowPosition)
          camera.position.add(delta)
          controls.target.add(delta)
          lastFollowPosition.copy(currentSelected)
        }
      }
      if (transition) {
        if (followingSelected) {
          const movingTarget = physicalPositions.get(selectedRef.current)
          if (movingTarget) {
            const delta = movingTarget.clone().sub(transition.endTarget)
            transition.endTarget.copy(movingTarget)
            transition.endPosition.add(delta)
          }
        }
        transition.elapsed += wallElapsed
        const progress = smoothStep(clamp(transition.elapsed / transition.duration, 0, 1))
        camera.position.lerpVectors(transition.startPosition, transition.endPosition, progress)
        controls.target.lerpVectors(transition.startTarget, transition.endTarget, progress)
        if (progress >= 1) {
          camera.position.copy(transition.endPosition)
          controls.target.copy(transition.endTarget)
          controls.enabled = true
          transition = null
        }
      } else {
        controls.update()
      }
      camera.lookAt(controls.target)
      camera.updateMatrixWorld()
      updatePlanetLabels(labels, physicalPositions, camera, width, height, mode === 'system' && systemBlend > 0.45, selectedRef.current, systemBlend)
      if (import.meta.env.DEV) {
        const selected = celestialBodies.find((body) => body.id === selectedRef.current)
        const selectedBody = physicalPositions.get(selectedRef.current)
        const selectedRadius = selected
          ? cutawayRef.current && mode === 'system'
            ? activeScale === 'true' ? 0.7 : Math.max(1.8, radiusToWorld(selected.radiusKm, activeScale, selected.id === SUN_DATA.id) * 2.7)
            : radiusToWorld(selected.radiusKm, activeScale, selected.id === SUN_DATA.id)
          : 0
        updateSceneDebug(mount, camera, controls.target, selectedBody, selectedRadius, Boolean(transition), followingSelected, trailBuffers.values(), mode, activeScale, height)
        mount.dataset.sunMaterialMap = String(Boolean(sun.material.map))
        mount.dataset.sunSurfaceVisible = String(sun.visible)
        mount.dataset.sunHaloVisible = String(sunHalo.visible)
        mount.dataset.sunCutawayVisible = String(Boolean(cutawayModel?.visible))
      }
      renderer.render(scene, camera)
    }
    animate(performance.now())

    return () => {
      cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp)
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost)
      controls.dispose()
      disposeScene(scene)
      loadedTextures.forEach((texture) => texture.dispose())
      labelsLayer.remove()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [onWebglUnavailable])

  return <div className="scene-canvas" ref={mountRef} aria-label="오비탈 아틀라스 인터랙티브 궤도 장면" />
}
