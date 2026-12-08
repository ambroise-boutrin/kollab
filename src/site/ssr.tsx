// Rendu du site vitrine en HTML au moment du build (scripts/seo.mjs) :
// les robots et les aperçus lisent le texte sans exécuter le JavaScript.
// Même arbre que main.tsx (Suspense autour du site) pour que le navigateur reprenne ce HTML tel quel.
import { Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import Site from './Site'
import { COPY } from './copy'

export function render(): string {
  return renderToString(
    <Suspense fallback={null}>
      <Site />
    </Suspense>,
  )
}

/** Toutes les questions de la page FAQ d'une langue, pour les données structurées (FAQPage). */
export function faq(lang: 'fr' | 'en'): { q: string; a: string }[] {
  const f = COPY[lang].faq
  return [...f.items, ...f.more.flatMap((g) => g.items)]
}
