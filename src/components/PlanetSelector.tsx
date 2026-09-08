import type { CelestialBodyData, CelestialBodyId } from '../data/types'

interface PlanetSelectorProps { bodies: CelestialBodyData[]; selected: CelestialBodyId; onSelect: (id: CelestialBodyId) => void }

export function PlanetSelector({ bodies, selected, onSelect }: PlanetSelectorProps) {
  return (
    <div className="planet-selector" aria-label="천체 선택">
      <span className="selector-label">천체</span>
      <div className="planet-strip">
        {bodies.map((body, index) => <button key={body.id} className={body.id === selected ? 'planet-chip selected' : 'planet-chip'} onClick={() => onSelect(body.id)}><span className="planet-chip-dot" style={{ background: body.accent }} /><span>{body.name}</span><small>{String(index + 1).padStart(2, '0')}</small></button>)}
      </div>
    </div>
  )
}
