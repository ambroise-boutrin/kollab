import { useEffect, useRef, useState, type RefObject } from 'react'

/** Fenêtres ouvertes, la dernière au-dessus : elle seule répond au clavier. */
const stack: HTMLElement[] = []
const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'

/**
 * Clavier d'une fenêtre : elle prend le focus à l'ouverture, Tab reste dedans, Échap ferme celle du dessus
 * (si `onClose` est donné), et le focus revient d'où il venait.
 */
export function useDialog<T extends HTMLElement>(onClose?: () => void): RefObject<T | null> {
  const ref = useRef<T>(null)
  // Lu au premier rendu, avant qu'un champ « autoFocus » ne prenne le focus.
  const [before] = useState(() => document.activeElement as HTMLElement | null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    stack.push(el)
    if (!el.contains(document.activeElement)) {
      el.tabIndex = -1
      el.focus({ preventScroll: true })
    }
    const onKey = (e: KeyboardEvent) => {
      if (stack.at(-1) !== el || e.defaultPrevented) return
      if (e.key === 'Escape') return close.current?.()
      if (e.key !== 'Tab') return
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.getClientRects().length > 0)
      if (!items.length) return e.preventDefault()
      const at = document.activeElement as HTMLElement | null
      const inside = !!at && at !== el && el.contains(at)
      const edge = e.shiftKey ? items[0] : items[items.length - 1]
      if (!inside || at === edge) {
        e.preventDefault()
        ;(e.shiftKey ? items[items.length - 1] : items[0]).focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(el), 1)
      const now = document.activeElement
      if (before?.isConnected && (!now || now === document.body || el.contains(now))) before.focus({ preventScroll: true })
    }
  }, [before])
  return ref
}
