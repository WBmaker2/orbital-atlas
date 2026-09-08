import type { ReactNode } from 'react'
import { PLANET_TYPE_LABELS } from '../data/planets'
import type { CelestialBodyData, InspectorTab, PlanetData, SunData } from '../data/types'
import { InteriorCutaway } from './InteriorCutaway'

interface InspectorPanelProps {
  body: CelestialBodyData
  tab: InspectorTab
  onTabChange: (tab: InspectorTab) => void
  onFocus: () => void
  onOpenSources: () => void
}

function formatNumber(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat('ko-KR', { maximumFractionDigits }).format(value)
}

export function InspectorPanel({ body, tab, onTabChange, onFocus, onOpenSources }: InspectorPanelProps) {
  const typeLabel = body.kind === 'star' ? `${body.starClass}형 주계열성` : PLANET_TYPE_LABELS[body.type]
  return (
    <aside className="inspector-panel" aria-label="천체 정보 패널">
      <div className="inspector-heading"><span className="eyebrow">선택한 천체</span><span className="planet-dot" style={{ background: body.accent }} /></div>
      <h1>{body.name}</h1>
      <p className="planet-type">{typeLabel} <span>·</span> {body.distanceLabel}</p>
      <button className="focus-button gi-pulse" onClick={onFocus} aria-label={`${body.name} 확대`}><span>⌖</span> {body.name} 확대</button>
      <div className="inspector-tabs" role="tablist" aria-label="천체 상세 탭">
        <button role="tab" aria-selected={tab === 'overview'} className={tab === 'overview' ? 'inspector-tab active' : 'inspector-tab'} onClick={() => onTabChange('overview')}>기본 정보</button>
        <button role="tab" aria-selected={tab === 'interior'} className={tab === 'interior' ? 'inspector-tab active' : 'inspector-tab'} onClick={() => onTabChange('interior')}>내부 구조</button>
      </div>
      {tab === 'overview' ? <Overview body={body} onOpenSources={onOpenSources} /> : <InteriorCutaway planet={body} />}
    </aside>
  )
}

function Overview({ body, onOpenSources }: { body: CelestialBodyData; onOpenSources: () => void }) {
  return body.kind === 'star'
    ? <SunOverview sun={body} onOpenSources={onOpenSources} />
    : <PlanetOverview planet={body} onOpenSources={onOpenSources} />
}

function OverviewShell({ body, children, onOpenSources, sourceLabel }: { body: CelestialBodyData; children: ReactNode; onOpenSources: () => void; sourceLabel: string }) {
  return (
    <div className="overview-content">
      <p className="planet-fact">{body.fact}</p>
      {body.appearanceNote && <p className="planet-appearance-note"><span>시각화</span>{body.appearanceNote}</p>}
      {children}
      <button className="source-link" onClick={onOpenSources}>{sourceLabel} <span>↗</span></button>
    </div>
  )
}

function PlanetOverview({ planet, onOpenSources }: { planet: PlanetData; onOpenSources: () => void }) {
  return <OverviewShell body={planet} onOpenSources={onOpenSources} sourceLabel="행성 출처">
    <div className="stat-list">
      <div className="stat-row"><span>평균 반지름</span><strong>{formatNumber(planet.radiusKm, 1)} <em>km</em></strong></div>
      <div className="stat-row"><span>질량</span><strong>{formatNumber(planet.massE24Kg, 3)} <em>×10²⁴ kg</em></strong></div>
      <div className="stat-row"><span>공전 주기</span><strong>{formatNumber(planet.orbitalPeriodDays, 2)} <em>일</em></strong></div>
      <div className="stat-row"><span>자전 주기</span><strong>{formatNumber(Math.abs(planet.siderealPeriodDays), 3)} <em>일 · {planet.siderealPeriodDays < 0 ? '역행' : '순행'}</em></strong></div>
    </div>
    <div className="model-note"><span>◌</span><div><strong>모형 안내</strong><p>행성을 보기 쉽게 크기와 거리를 조정한 모형입니다. 실제 비율은 실제 축척에서 확인하세요.</p></div></div>
  </OverviewShell>
}

function SunOverview({ sun, onOpenSources }: { sun: SunData; onOpenSources: () => void }) {
  return <OverviewShell body={sun} onOpenSources={onOpenSources} sourceLabel="태양 출처">
    <div className="stat-list">
      <div className="stat-row"><span>항성 분류</span><strong>{sun.starClass} <em>주계열성</em></strong></div>
      <div className="stat-row"><span>평균 반지름</span><strong>{formatNumber(sun.radiusKm, 0)} <em>km</em></strong></div>
      <div className="stat-row"><span>질량</span><strong>{formatNumber(sun.massE24Kg / 1000000, 4)} <em>×10³⁰ kg</em></strong></div>
      <div className="stat-row"><span>광구 온도</span><strong>약 {formatNumber(sun.photosphereTemperatureC, 0)} <em>°C</em></strong></div>
      <div className="stat-row"><span>중심핵 온도</span><strong>약 {formatNumber(sun.coreTemperatureC / 10000, 0)} <em>만 °C</em></strong></div>
      <div className="stat-row"><span>자전 주기</span><strong>적도 {sun.equatorialRotationDays}일 · 극 {sun.polarRotationDays}일</strong></div>
      <div className="stat-row"><span>에너지원</span><strong>{sun.energySource}</strong></div>
    </div>
    <div className="model-note"><span>☼</span><div><strong>태양의 위치</strong><p>이 모형에서는 태양을 중심에 고정하고 행성의 궤도 운동을 보여줍니다.</p></div></div>
  </OverviewShell>
}
