import { PLANETS } from '../data/planets'
import type { BodyState, PlanetId } from '../data/types'
import { stateFromElements, velocityVerletStep } from './orbitMath'

export const FIXED_STEP_DAYS = 0.25
export const MAX_STEPS_PER_FRAME = 80

export interface SimulationSnapshot {
  daysSinceJ2000: number
  accumulatorDays: number
  bodies: Record<PlanetId, BodyState>
}

export function createInitialSnapshot(): SimulationSnapshot {
  const bodies = Object.fromEntries(PLANETS.map((planet) => [
    planet.id,
    stateFromElements(planet.id, planet.orbitalElements),
  ])) as Record<PlanetId, BodyState>
  return { daysSinceJ2000: 0, accumulatorDays: 0, bodies }
}

export function advanceSnapshot(snapshot: SimulationSnapshot, elapsedSeconds: number, daysPerSecond: number): SimulationSnapshot {
  const requestedDays = Math.max(0, elapsedSeconds) * Math.max(0, daysPerSecond)
  const boundedIncomingDays = Math.min(requestedDays, MAX_STEPS_PER_FRAME * FIXED_STEP_DAYS)
  const availableDays = snapshot.accumulatorDays + boundedIncomingDays
  const steps = Math.min(Math.floor((availableDays + 1e-10) / FIXED_STEP_DAYS), MAX_STEPS_PER_FRAME)
  const remainingDays = Math.max(0, availableDays - steps * FIXED_STEP_DAYS)
  if (steps === 0) return { ...snapshot, accumulatorDays: remainingDays }
  const bodies = { ...snapshot.bodies }
  for (const planet of PLANETS) {
    let body = snapshot.bodies[planet.id]
    for (let step = 0; step < steps; step += 1) body = velocityVerletStep(body, FIXED_STEP_DAYS)
    bodies[planet.id] = body
  }
  return { daysSinceJ2000: snapshot.daysSinceJ2000 + steps * FIXED_STEP_DAYS, accumulatorDays: remainingDays, bodies }
}

export function resetSnapshot(): SimulationSnapshot {
  return createInitialSnapshot()
}
