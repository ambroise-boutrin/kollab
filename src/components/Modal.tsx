import { useEffect, useId, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { useDialog } from '../lib/useDialog'

/** Écran tactile : on n'ouvre pas le clavier d'office. */
export const touchScreen = () => window.matchMedia?.('(pointer: coarse)').matches ?? false

/** Fenêtre au centre de l'écran (en bas sur téléphone, plein écran si `full`). Échap ou clic dehors pour fermer. */
export function Modal({ title, onClose, children, wide = false, footer, full = false }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode; full?: boolean }) {
  const dialog = useDialog<HTMLDivElement>(onClose)
  const titleId = useId()
  return createPortal(
    <div className="modal-back sheet-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className={`modal sheet${wide ? ' wide' : ''}${full ? ' full' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-btn" aria-label="Fermer" onClick={onClose}><Icon name="close" size={18} /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/**
 * Écran de téléphone, debout ou couché, suivi au redimensionnement.
 * Même condition que toutes les règles « téléphone » du CSS : les changer ensemble.
 */
export function usePhone() {
  const q = '(max-width: 820px), (max-height: 500px) and (pointer: coarse)'
  const [phone, setPhone] = useState(() => window.matchMedia?.(q).matches ?? false)
  useEffect(() => {
    const m = window.matchMedia?.(q)
    if (!m) return
    const on = () => setPhone(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return phone
}
