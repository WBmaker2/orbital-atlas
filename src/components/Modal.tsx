import { useEffect, useRef, type ReactNode } from 'react'

interface ModalProps { title: string; onClose: () => void; children: ReactNode }

export function Modal({ title, onClose, children }: ModalProps) {
  const modalRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const getFocusable = () => Array.from(modalRef.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter((element) => !element.hasAttribute('disabled'))
    const focusFirst = () => (getFocusable()[0] ?? modalRef.current)?.focus()
    const focusTimer = window.setTimeout(focusFirst, 0)
    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      if (focusable.length === 0) { event.preventDefault(); modalRef.current?.focus(); return }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleTab)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleTab)
      previous?.focus()
    }
  }, [])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}><div className="modal-head"><h2 id="modal-title">{title}</h2><button className="modal-close" onClick={onClose} aria-label="닫기">×</button></div>{children}</section></div>
}
