import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { InspectorPanel } from './components/InspectorPanel'
import { Modal } from './components/Modal'
import { NavigationRail } from './components/NavigationRail'
import { PlanetSelector } from './components/PlanetSelector'
import { PlaybackBar } from './components/PlaybackBar'
import { SceneCanvas } from './components/SceneCanvas'
import { DATA_SOURCES, PLANET_BY_ID, PLANETS } from './data/planets'
import { SUN_DATA } from './data/sun'
import type { CelestialBodyId, InspectorTab, ViewMode } from './data/types'
import { advanceSnapshot, createInitialSnapshot, resetSnapshot } from './physics/simulation'
import { assetPath } from './scene/assetPath'
import type { ScaleMode } from './scene/visualScale'

type ModalMode = 'sources' | 'updates' | null

export default function App() {
  const [selectedBody, setSelectedBody] = useState<CelestialBodyId>('earth')
  const [viewMode, setViewMode] = useState<ViewMode>('galaxy')
  const [scaleMode, setScaleMode] = useState<ScaleMode>('illustrative')
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('overview')
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showTrails, setShowTrails] = useState(true)
  const [snapshot, setSnapshot] = useState(createInitialSnapshot)
  const [focusNonce, setFocusNonce] = useState(0)
  const [overviewNonce, setOverviewNonce] = useState(0)
  const [modal, setModal] = useState<ModalMode>(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const speedRef = useRef(speed)
  const pausedRef = useRef(paused)
  const currentBody = selectedBody === 'sun' ? SUN_DATA : PLANET_BY_ID[selectedBody]

  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { pausedRef.current = paused }, [paused])
  useEffect(() => {
    let frame = 0
    let previous = performance.now()
    const tick = (time: number) => {
      const elapsed = Math.min((time - previous) / 1000, 0.25)
      previous = time
      if (!pausedRef.current) setSnapshot((current) => advanceSnapshot(current, elapsed, speedRef.current))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    if (inspectorTab === 'interior') {
      setScaleMode('illustrative')
      setViewMode('system')
      setFocusNonce((value) => value + 1)
    }
  }, [inspectorTab])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setModal(null); return }
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, button, a, select, [role="button"], [contenteditable="true"]')) return
      if (event.key.toLowerCase() === 'g') {
        setInspectorTab('overview')
        setViewMode('galaxy')
      }
      if (event.key.toLowerCase() === 's') {
        setInspectorTab('overview')
        setOverviewNonce((value) => value + 1)
        setViewMode('system')
      }
      if (event.key === ' ') { event.preventDefault(); setPaused((value) => !value) }
      if (event.key.toLowerCase() === 'r') setSnapshot(resetSnapshot())
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const handleSelect = useCallback((id: CelestialBodyId) => {
    setSelectedBody(id)
    setViewMode('system')
  }, [])
  const handleChangeView = useCallback((mode: ViewMode) => {
    setInspectorTab('overview')
    if (mode === 'system') {
      setOverviewNonce((value) => value + 1)
    }
    setViewMode(mode)
  }, [])
  const handleUnavailable = useCallback(() => setWebglUnavailable(true), [])
  const handleReset = () => setSnapshot(resetSnapshot())
  const sourceRows = useMemo(() => [{ name: SUN_DATA.name, url: SUN_DATA.sourceUrl }, ...PLANETS.map((planet) => ({ name: planet.name, url: planet.sourceUrl }))], [])

  return (
    <div className="app-shell">
      <NavigationRail viewMode={viewMode} onChangeView={handleChangeView} onOpenSources={() => setModal('sources')} onOpenUpdates={() => setModal('updates')} />
      <main className="atlas-main">
        <header className="top-header">
          <div><span className="eyebrow">인터랙티브 천문대</span><h1>오비탈 아틀라스</h1></div>
          <div className="header-status"><span className="status-dot" /><div><strong>태양계 / {viewMode === 'system' ? '태양 중심 기준' : '은하 전체 보기'}</strong><small>뉴턴 근사 · J2000.0 기준 시점</small></div></div>
          <button disabled={viewMode === 'galaxy'} aria-label={viewMode === 'galaxy' ? '은하 전체 보기는 설명용 축척을 사용합니다' : '태양계 축척 전환'} className={viewMode === 'system' && scaleMode === 'true' ? 'scale-toggle active' : 'scale-toggle'} onClick={() => { setScaleMode((value) => value === 'true' ? 'illustrative' : 'true'); if (inspectorTab === 'interior') setInspectorTab('overview') }}><span className="scale-icon">◐</span><span><strong>{viewMode === 'galaxy' ? '설명용 보기' : scaleMode === 'true' ? '실제 축척' : '설명용 보기'}</strong><small>{viewMode === 'galaxy' ? '은하 전체 보기' : scaleMode === 'true' ? '공통 축척' : '보기 쉽게 조정'}</small></span><i /></button>
        </header>
        <div className="workspace-grid">
          <section className="scene-panel" aria-label="오비탈 아틀라스 3D 장면">
            <div className="scene-topline"><span className="scene-kicker">{inspectorTab === 'interior' ? '내부 단면 / 01' : viewMode === 'galaxy' ? '은하 전체 보기 / 01' : '태양계 / 01'}</span><span className="scene-caption">{inspectorTab === 'interior' ? '설명용 내부 · 층은 실제 축척이 아님' : viewMode === 'galaxy' ? '설명용 은하 전체 보기' : scaleMode === 'true' ? '거리와 반지름 공통 축척' : '방향 파악을 위해 거리를 압축함'}</span></div>
            <SceneCanvas {...{ snapshot, selectedBody, viewMode, scaleMode, showTrails, focusNonce, overviewNonce, onSelectBody: handleSelect, onWebglUnavailable: handleUnavailable, cutaway: inspectorTab === 'interior' }} />
            {viewMode === 'galaxy' && <div className="galaxy-cta"><span className="eyebrow">은하 전체 보기</span><h2>넓은 우주 속<br />태양계를 찾아보세요.</h2><p>은하 이미지는 설명용입니다. 태양계로 들어가 행성의 궤도 운동을 살펴보세요.</p><button className="primary-button gi-pulse" onClick={() => handleChangeView('system')}>태양계로 들어가기 <span>→</span></button></div>}
            {webglUnavailable && <div className="webgl-fallback"><span className="fallback-icon">◎</span><strong>3D 렌더링을 사용할 수 없습니다</strong><p>브라우저 또는 기기에서 WebGL을 제공하지 않았습니다. 과학 설명과 조작부는 사용할 수 있지만, 장면을 보려면 WebGL을 지원하는 브라우저가 필요합니다.</p></div>}
            <div className="scene-legend"><span><i className="legend-orbit" />예상 궤도</span><span><i className="legend-trail" />이동 궤적</span><span><i className="legend-marker" />선택 표시</span></div>
          </section>
          <InspectorPanel body={currentBody} tab={inspectorTab} onTabChange={setInspectorTab} onFocus={() => setFocusNonce((value) => value + 1)} onOpenSources={() => setModal('sources')} />
        </div>
        <PlaybackBar paused={paused} speed={speed} daysSinceJ2000={snapshot.daysSinceJ2000} showTrails={showTrails} onTogglePause={() => setPaused((value) => !value)} onSpeedChange={setSpeed} onToggleTrails={() => setShowTrails((value) => !value)} onReset={handleReset} />
        <PlanetSelector bodies={[SUN_DATA, ...PLANETS]} selected={selectedBody} onSelect={handleSelect} />
      </main>
      {modal === 'sources' && <Modal title="출처 및 방법" onClose={() => setModal(null)}><div className="modal-copy"><p>행성 위치는 JPL 근사 요소를 사용해 J2000.0에서 시작합니다. 시뮬레이션은 AU/일과 태양 질량 단위로 일정한 시간 간격마다 위치와 속도를 계산하는 속도 베를레 적분법을 사용합니다.</p><p>이 교육용 축약 모형에서는 태양 중력이 지배적인 힘입니다. 태양은 태양 중심 모형의 원점에 고정하며, 행성 8개의 물리 적분에만 궤도 자료를 사용합니다.</p><h3>NASA / JPL 출처</h3><a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noreferrer">JPL 근사 궤도 요소 ↗</a><a href="https://ssd.jpl.nasa.gov/astro_par.html" target="_blank" rel="noreferrer">JPL 천문 상수 ↗</a><a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noreferrer">JPL 물리 매개변수 ↗</a><a href="https://science.nasa.gov/sun/facts/" target="_blank" rel="noreferrer">NASA 태양 사실 자료 ↗</a><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html" target="_blank" rel="noreferrer">NASA 태양 자료표: 반지름·질량 ↗</a><a href="https://ssd.jpl.nasa.gov/astro_par.html" target="_blank" rel="noreferrer">JPL 천문 상수: 태양 중심 모형 ↗</a>{sourceRows.map((row) => <a href={row.url} target="_blank" rel="noreferrer" key={row.name}>{row.name} 자료 ↗</a>)}<h3>시각 자료</h3><p>태양·수성·금성·토성·천왕성·해왕성은 ChatGPT 이미지 생성으로 만든 설명용 UV 텍스처이고, 지구·화성·목성·은하는 Higgsfield 생성 이미지입니다. 색상과 무늬를 조정한 생성 시각 자료이며 관측 사진이나 정확한 과학 지도가 아닙니다.</p><a href="https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0" target="_blank" rel="noreferrer">천왕성·해왕성 2024 색 재평가 ↗</a><a href={assetPath('/assets/provenance.json')} target="_blank" rel="noreferrer">이미지 출처 기록 ↗</a></div></Modal>}
      {modal === 'updates' && <Modal title="업데이트 내역" onClose={() => setModal(null)}><div className="update-log"><div><span>2026년 09월 08일</span><strong>첫 화면을 은하 보기로 변경</strong><p>처음 접속하면 넓은 은하 속에서 태양계를 찾는 화면부터 시작하도록 바꾸었습니다. 태양계로 들어가면 기존의 궤도 탐색을 이어갈 수 있습니다.</p></div><div><span>2026년 09월 08일</span><strong>GitHub Pages 경로 정리</strong><p>공개 사이트의 하위 경로에서도 태양계 이미지와 이미지 출처 기록이 열리도록 연결 경로를 정리했습니다.</p></div><div><span>2026년 09월 08일</span><strong>태양 탐색 추가</strong><p>천체 목록에서 태양을 선택하고 확대할 수 있게 했습니다. 태양의 별 정보와 핵·복사층·대류층·광구 단면을 살펴볼 수 있습니다.</p></div><div><span>2026년 09월 08일</span><strong>태양 이미지 개선</strong><p>입상 무늬와 작은 흑점을 볼 수 있는 색상 조정 이미지를 적용했습니다. 이 이미지는 실제 관측 사진이 아닌 설명용 자료입니다.</p></div><div><span>2026년 09월 08일</span><strong>행성 이미지 개선</strong><p>ChatGPT로 생성한 수성·금성·토성·천왕성·해왕성 이미지를 적용했습니다. 확대 시 표면과 구름 무늬를 개선하고 토성 고리의 띠와 틈을 표현했습니다.</p></div><div><span>2026년 09월 08일</span><strong>오비탈 아틀라스 초기 구현</strong><p>뉴턴 J2000 시뮬레이션, 3D 탐색, 행성 살펴보기와 내부 모형을 구현했습니다.</p></div><div><span>2026년 09월 08일</span><strong>과학 검토 반영</strong><p>JPL 물리값, 행성별 NASA 링크, 희석된 목성 핵과 거대 얼음 행성 내부 설명을 업데이트했습니다.</p></div><div><span>2026년 09월 08일</span><strong>한국어 UI 지원</strong><p>사용자에게 보이는 문구와 접근성 라벨을 한국어로 정리했습니다.</p></div></div></Modal>}
    </div>
  )
}
