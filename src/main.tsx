import { StrictMode, Suspense, lazy } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { IS_TAURI } from './lib/base'
import { startUpdates } from './lib/updates'
import { blockPinchZoom, trackViewport } from './lib/viewport'
import { applyTheme, loadThemeChoice } from './lib/themes'
import { captureOffer } from './lib/offerIntent'
import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import './styles.css'
import './phone.css'

/**
 * Deux entrées dans la même appli :
 * - `/` : le site de présentation (vitrine), pour les visiteurs du web ;
 * - `/app` : l'outil lui-même.
 * Dans Tauri, l'outil est servi à la racine, sans vitrine. Une PWA installée ouvre toujours l'outil.
 */
const installed =
  IS_TAURI ||
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

const { pathname, search, hash } = window.location
const inApp = pathname === '/app' || pathname.startsWith('/app/')
const invited = new URLSearchParams(search).has('invitation')
// Lien client (/c/<jeton>) : page en lecture seule, sans compte, ni vitrine ni outil.
const clientToken = IS_TAURI ? null : (/^\/c\/([A-Za-z0-9_-]{4,64})\/?$/.exec(pathname)?.[1] ?? null)
// Web : anciens liens d'invitation (/?invitation=…) et PWA installée, direction l'outil sous /app.
if (!IS_TAURI && !inApp && !clientToken && (installed || invited)) {
  window.history.replaceState(null, '', `/app/${search}${hash}`)
}
const showApp = !clientToken && (IS_TAURI || inApp || installed || invited)
if (showApp) document.documentElement.classList.add('in-app')

// Le site propose « Installer l'app » : on garde l'invitation du navigateur, qui arrive parfois avant le site.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  ;(window as Window & { kInstall?: Event }).kInstall = e
})

const AppRoot = lazy(() => import('./AppRoot'))
const Site = lazy(() => import('./site/Site'))
const GitHubDone = lazy(() => import('./GitHubDone'))
const ClientPage = lazy(() => import('./client/ClientPage'))
// Petite fenêtre de connexion GitHub ouverte par l'app : pas d'app complète dedans.
const ghPopup = new URLSearchParams(search).has('gh-popup')

if (showApp) {
  captureOffer()
  blockPinchZoom()
  applyTheme(loadThemeChoice())
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(loadThemeChoice()))
}

// Mises à jour : updater Tauri sur le bureau, service worker (hors ligne compris) sur le web.
startUpdates()
trackViewport()

const rootEl = document.getElementById('root')!
const tree = (
  <StrictMode>
    <Suspense fallback={null}>{clientToken ? <ClientPage token={clientToken} /> : ghPopup ? <GitHubDone /> : showApp ? <AppRoot installed={installed} /> : <Site />}</Suspense>
  </StrictMode>
)
// Les pages du site arrivent déjà rendues (scripts/seo.mjs) : React reprend ce HTML au lieu de l'effacer.
if (rootEl.hasAttribute('data-ssr') && !clientToken && !ghPopup && !showApp) hydrateRoot(rootEl, tree)
else {
  rootEl.removeAttribute('data-ssr')
  rootEl.textContent = ''
  createRoot(rootEl).render(tree)
}
