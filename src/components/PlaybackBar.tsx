interface PlaybackBarProps {
  paused: boolean
  speed: number
  daysSinceJ2000: number
  showTrails: boolean
  onTogglePause: () => void
  onSpeedChange: (speed: number) => void
  onToggleTrails: () => void
  onReset: () => void
}

const SPEEDS = [0.25, 1, 10, 50]

function dateLabel(daysSinceJ2000: number) {
  const date = new Date(Date.UTC(2000, 0, 1, 12) + daysSinceJ2000 * 86400000)
  return date.toISOString().slice(0, 10)
}

export function PlaybackBar({ paused, speed, daysSinceJ2000, showTrails, onTogglePause, onSpeedChange, onToggleTrails, onReset }: PlaybackBarProps) {
  return (
    <div className="playback-bar">
      <div className="playback-date"><span className="eyebrow">시뮬레이션 기준 시점</span><strong>J2000 · {dateLabel(daysSinceJ2000)}</strong></div>
      <div className="playback-center">
        <button className="round-control" onClick={onReset} aria-label="시뮬레이션 초기화">↺</button>
        <button className="play-button gi-pulse" onClick={onTogglePause} aria-label={paused ? '시뮬레이션 재생' : '시뮬레이션 일시정지'}>{paused ? '▶' : 'Ⅱ'}</button>
        <div className="speed-controls" aria-label="시뮬레이션 속도">
          {SPEEDS.map((item) => <button key={item} title={`${item}일씩 매초 진행`} aria-label={`${item}일씩 매초 진행`} className={speed === item ? 'speed-button active' : 'speed-button'} onClick={() => onSpeedChange(item)}><span className="speed-full">{item} 일/초</span><span className="speed-short">{item === 0.25 ? '.25' : item}</span></button>)}<span className="speed-unit" aria-hidden="true">일/초</span>
        </div>
      </div>
      <div className="playback-options"><span className="speed-help">실제 1초 = 시뮬레이션 {speed}일</span><span className="live-pill"><i />{paused ? '일시정지' : '재생 중'}</span><button className={showTrails ? 'trail-toggle active' : 'trail-toggle'} onClick={onToggleTrails} aria-label="이동 궤적 표시 전환"><span>◌</span> 이동 궤적</button></div>
    </div>
  )
}
