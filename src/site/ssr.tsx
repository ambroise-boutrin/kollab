// Rendu du site vitrine en HTML au moment du build (scripts/seo.mjs) :
// les robots et les aperçus lisent le texte sans exécuter le JavaScript.
// Même arbre que main.tsx (Suspense autour du site) pour que le navigateur reprenne ce HTML tel quel.
import { Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import Site from './Site'

export function render(): string {
  return renderToString(
    <Suspense fallback={null}>
      <Site />
    </Suspense>,
  )
}
