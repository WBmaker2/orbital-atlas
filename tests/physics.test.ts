import { describe, expect, it } from 'vitest'
import { PLANET_BY_ID, PLANETS } from '../src/data/planets'
import { SUN_DATA } from '../src/data/sun'
import { distance, specificOrbitalEnergy, stateFromElements, velocityVerletStep } from '../src/physics/orbitMath'
import { advanceSnapshot, createInitialSnapshot, FIXED_STEP_DAYS, resetSnapshot } from '../src/physics/simulation'
import { focusViewConfig } from '../src/scene/camera'
import { AU_TO_WORLD, KILOMETERS_PER_AU, radiusToWorld, SUN_RADIUS_KM } from '../src/scene/visualScale'

function runAtFrameRate(frameRate: number, seconds: number, daysPerSecond: number) {
  let snapshot = createInitialSnapshot()
  const frameCount = Math.round(frameRate * seconds)
  for (let frame = 0; frame < frameCount; frame += 1) snapshot = advanceSnapshot(snapshot, 1 / frameRate, daysPerSecond)
  return snapshot
}

describe('J2000 orbital model', () => {
  it('creates finite JPL element states in AU and AU/day', () => {
    for (const planet of Object.values(PLANET_BY_ID)) {
      const state = stateFromElements(planet.id, planet.orbitalElements)
      expect(Number.isFinite(state.position.x)).toBe(true)
      expect(Number.isFinite(state.velocity.y)).toBe(true)
      expect(distance(state.position)).toBeGreaterThan(0)
    }
  })

  it('starts Earth near one AU with the expected bound orbit energy', () => {
    const earth = stateFromElements('earth', PLANET_BY_ID.earth.orbitalElements)
    expect(distance(earth.position)).toBeGreaterThan(0.97)
    expect(distance(earth.position)).toBeLessThan(1.03)
    expect(specificOrbitalEnergy(earth)).toBeLessThan(0)
  })

  it('keeps Mercury phase inside its eccentric perihelion-aphelion envelope', () => {
    const mercury = stateFromElements('mercury', PLANET_BY_ID.mercury.orbitalElements)
    const { semiMajorAxisAu, eccentricity } = PLANET_BY_ID.mercury.orbitalElements
    const radius = distance(mercury.position)
    expect(radius).toBeGreaterThan(semiMajorAxisAu * (1 - eccentricity) - 1e-10)
    expect(radius).toBeLessThan(semiMajorAxisAu * (1 + eccentricity) + 1e-10)
    expect(specificOrbitalEnergy(mercury)).toBeLessThan(0)
  })

  it('keeps a one-year Earth vector close to the analytic state at the actual integration time', () => {
    let state = stateFromElements('earth', PLANET_BY_ID.earth.orbitalElements)
    const stepCount = Math.round(365.256 / FIXED_STEP_DAYS)
    for (let step = 0; step < stepCount; step += 1) state = velocityVerletStep(state, FIXED_STEP_DAYS)
    const analytic = stateFromElements('earth', PLANET_BY_ID.earth.orbitalElements, stepCount * FIXED_STEP_DAYS)
    expect(distance(state.position, analytic.position)).toBeLessThan(0.002)
    expect(distance(state.position)).toBeGreaterThan(0.97)
    expect(distance(state.position)).toBeLessThan(1.03)
  })

  it('preserves energy tightly with the fixed-step velocity Verlet integrator', () => {
    let state = stateFromElements('earth', PLANET_BY_ID.earth.orbitalElements)
    const initialEnergy = specificOrbitalEnergy(state)
    for (let step = 0; step < 4000; step += 1) state = velocityVerletStep(state, FIXED_STEP_DAYS)
    const relativeDrift = Math.abs((specificOrbitalEnergy(state) - initialEnergy) / initialEnergy)
    expect(relativeDrift).toBeLessThan(0.00001)
  })

  it('shows second-order convergence for Mercury against its analytic 30-day state', () => {
    const initial = stateFromElements('mercury', PLANET_BY_ID.mercury.orbitalElements)
    const analytic = stateFromElements('mercury', PLANET_BY_ID.mercury.orbitalElements, 30)
    const integrate = (stepDays: number, totalDays: number) => {
      let state = initial
      for (let step = 0; step < Math.round(totalDays / stepDays); step += 1) state = velocityVerletStep(state, stepDays)
      return state
    }
    const coarse = integrate(0.25, 30)
    const fine = integrate(0.125, 30)
    const coarseError = distance(coarse.position, analytic.position)
    const fineError = distance(fine.position, analytic.position)
    expect(coarseError).toBeLessThan(0.001)
    expect(fineError).toBeLessThan(coarseError / 3)
  })

  it('keeps true-scale solar radius proportional to the AU kilometer definition', () => {
    const sunRadiusInAu = radiusToWorld(SUN_RADIUS_KM, 'true', true) / AU_TO_WORLD
    expect(sunRadiusInAu).toBeCloseTo(SUN_RADIUS_KM / KILOMETERS_PER_AU, 12)
  })

  it('keeps the solar model separate from the eight integrated planets', () => {
    expect(PLANETS).toHaveLength(8)
    expect(PLANETS.some((planet) => (planet.id as string) === SUN_DATA.id)).toBe(false)
    expect(PLANETS.every((planet) => 'orbitalElements' in planet && 'orbitalPeriodDays' in planet)).toBe(true)
    expect('orbitalElements' in SUN_DATA).toBe(false)
    expect('orbitalPeriodDays' in SUN_DATA).toBe(false)
  })

  it('keeps the Sun interior focus outside its explanatory cutaway at both scales', () => {
    for (const mode of ['illustrative', 'true'] as const) {
      const config = focusViewConfig(SUN_DATA, mode, 7.5, true)
      const radius = radiusToWorld(SUN_RADIUS_KM, mode, true)
      expect(Number.isFinite(config.distance)).toBe(true)
      expect(config.distance / radius).toBeGreaterThanOrEqual(5)
    }
    expect(focusViewConfig(SUN_DATA, 'illustrative', 7.5, false).distance).toBe(7.5)
  })
})

describe('simulation clock', () => {
  it('gives the same elapsed simulation time at common frame rates', () => {
    const at30 = runAtFrameRate(30, 10, 1)
    const at60 = runAtFrameRate(60, 10, 1)
    const at144 = runAtFrameRate(144, 10, 1)
    expect(at30.daysSinceJ2000).toBeCloseTo(at60.daysSinceJ2000, 8)
    expect(at60.daysSinceJ2000).toBeCloseTo(at144.daysSinceJ2000, 8)
    expect(at60.daysSinceJ2000).toBeCloseTo(10, 8)
  })

  it('accumulates a quarter day consistently across 30, 60 and 144 Hz', () => {
    const at30 = runAtFrameRate(30, 1, 0.25)
    const at60 = runAtFrameRate(60, 1, 0.25)
    const at144 = runAtFrameRate(144, 1, 0.25)
    expect(at30.daysSinceJ2000).toBeCloseTo(0.25, 8)
    expect(at30.daysSinceJ2000).toBeCloseTo(at60.daysSinceJ2000, 8)
    expect(at60.daysSinceJ2000).toBeCloseTo(at144.daysSinceJ2000, 8)
  })

  it('does not advance when paused and resets date plus fractional clock', () => {
    const running = runAtFrameRate(60, 2.1, 1)
    const paused = advanceSnapshot(running, 10, 0)
    expect(paused.daysSinceJ2000).toBe(running.daysSinceJ2000)
    expect(paused.bodies.earth.position).toEqual(running.bodies.earth.position)
    const reset = resetSnapshot()
    expect(reset.daysSinceJ2000).toBe(0)
    expect(reset.accumulatorDays).toBe(0)
  })

  it('bounds a large hidden-tab elapsed interval to one frame budget', () => {
    const snapshot = advanceSnapshot(createInitialSnapshot(), 600, 50)
    expect(snapshot.daysSinceJ2000).toBeLessThanOrEqual(20)
    expect(snapshot.accumulatorDays).toBeLessThan(FIXED_STEP_DAYS)
  })
})
