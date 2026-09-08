import type { CelestialBodyData } from '../data/types'

interface InteriorCutawayProps { planet: CelestialBodyData }

export function InteriorCutaway({ planet }: InteriorCutawayProps) {
  const layers = [...planet.layers].reverse()
  return (
    <div className="cutaway-wrap">
      <div className="cutaway-visual" aria-label={`${planet.name} 설명용 내부 단면`}>
        <div className="cutaway-sphere">
          {layers.map((layer, index) => (
            <div
              className="cutaway-layer"
              key={layer.name}
              title={`${layer.name}: ${layer.detail}`}
              style={{ background: layer.color, inset: `${index * 12}%`, zIndex: index + 1 }}
            />
          ))}
          <div className="cutaway-mask" />
        </div>
        <div className="cutaway-labels">
          {planet.layers.map((layer, index) => <span key={layer.name} style={{ top: `${12 + index * (66 / Math.max(1, planet.layers.length - 1))}%` }}><i style={{ background: layer.color }} />{layer.name}</span>)}
        </div>
      </div>
      <p className="cutaway-note">설명용 모형 · {planet.interiorNote}</p>
      {planet.kind === 'star' && <p className="atmosphere-note"><strong>바깥 대기</strong> 광구 바깥에는 채층·천이영역·코로나가 이어집니다.</p>}
      <div className="layer-list">
        {planet.layers.map((layer) => <div className="layer-row" key={layer.name}><span className="layer-swatch" style={{ background: layer.color }} /><div><strong>{layer.name}</strong><small>{layer.detail}</small></div></div>)}
      </div>
    </div>
  )
}
