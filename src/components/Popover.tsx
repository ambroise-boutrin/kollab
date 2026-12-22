import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Petit menu ancré à un bouton ; se ferme au clic dehors ou avec Échap. */
export function Popover({
  button,
  children,
  className = '',
  label,
  hold = false,
}: {
  button: (p: { open: boolean; toggle: () => void }) => ReactNode
  children: (close: () => void) => ReactNode
  className?: string
  label: string
  /** Une fenêtre est ouverte par-dessus : le menu l'attend sans se fermer. */
  hold?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open || hold) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      // Dans une fenêtre, Échap ferme le menu d'abord, pas la fenêtre avec.
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, hold])

  return (
    <div className={`pop-anchor ${className}`} ref={ref}>
      {button({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className="pop" role="menu" aria-label={label}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
