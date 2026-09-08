export type PlanetId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'

export type CelestialBodyId = PlanetId | 'sun'

export type ViewMode = 'galaxy' | 'system'
export type InspectorTab = 'overview' | 'interior'

export interface OrbitalElements {
  semiMajorAxisAu: number
  eccentricity: number
  inclinationDeg: number
  meanLongitudeDeg: number
  longitudeOfPeriapsisDeg: number
  longitudeOfAscendingNodeDeg: number
}

export interface LayerData {
  name: string
  color: string
  detail: string
}

export interface CelestialBodyCommonData {
  id: CelestialBodyId
  name: string
  kind: 'planet' | 'star'
  color: string
  accent: string
  radiusKm: number
  massE24Kg: number
  distanceLabel: string
  fact: string
  layers: LayerData[]
  texturePath: string
  sourceUrl: string
  interiorNote: string
  appearanceNote?: string
}

export interface PlanetData extends CelestialBodyCommonData {
  id: PlanetId
  kind: 'planet'
  type: 'terrestrial' | 'gas giant' | 'ice giant'
  siderealPeriodDays: number
  massEarths: number
  orbitalPeriodDays: number
  orbitalElements: OrbitalElements
}

export interface SunData extends CelestialBodyCommonData {
  id: 'sun'
  kind: 'star'
  starClass: 'G2V'
  photosphereTemperatureC: number
  coreTemperatureC: number
  equatorialRotationDays: number
  polarRotationDays: number
  energySource: string
}

export type CelestialBodyData = PlanetData | SunData

export interface Vector3Like {
  x: number
  y: number
  z: number
}

export interface BodyState {
  id: PlanetId
  position: Vector3Like
  velocity: Vector3Like
}
