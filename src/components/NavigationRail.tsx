import type { ViewMode } from '../data/types'

interface NavigationRailProps {
  viewMode: ViewMode
  onChangeView: (mode: ViewMode) => void
  onOpenSources: () => void
  onOpenUpdates: () => void
}

export function NavigationRail({ viewMode, onChangeView, onOpenSources, onOpenUpdates }: NavigationRailProps) {
  return (
    <aside className="nav-rail" aria-label="오비탈 아틀라스 탐색">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
        <div><strong>오비탈</strong><small>아틀라스 / 01</small></div>
      </div>
      <div className="nav-section-label">탐색</div>
      <nav className="nav-menu">
        <button className={viewMode === 'galaxy' ? 'nav-button active' : 'nav-button'} onClick={() => onChangeView('galaxy')}>
          <span className="nav-icon">✦</span><span>은하 보기</span><kbd>G</kbd>
        </button>
        <button className={viewMode === 'system' ? 'nav-button active' : 'nav-button'} onClick={() => onChangeView('system')}>
          <span className="nav-icon">◎</span><span>태양계</span><kbd>S</kbd>
        </button>
      </nav>
      <div className="nav-footer">
        <div className="data-badge"><span className="status-dot" />J2000 데이터</div>
        <button className="text-button" onClick={onOpenSources}>출처 및 방법 <span>↗</span></button>
        <button className="update-button" onClick={onOpenUpdates}>업데이트 내역 <span>↗</span></button>
      </div>
    </aside>
  )
}
