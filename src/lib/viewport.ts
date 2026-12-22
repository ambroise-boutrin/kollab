/**
 * Suit la zone réellement visible (clavier ouvert sur téléphone) dans --vv-h / --vv-top,
 * pour que les fenêtres restent au-dessus du clavier.
 */
export function trackViewport() {
  const vv = window.visualViewport
  if (!vv) return
  const root = document.documentElement.style
  let raf = 0
  const set = () => {
    // Page agrandie au doigt : la zone visible rétrécit sans que le clavier soit ouvert.
    if (vv.scale > 1.01) return
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      root.setProperty('--vv-h', `${vv.height}px`)
      root.setProperty('--vv-top', `${vv.offsetTop}px`)
      document.documentElement.classList.toggle('kb-open', window.innerHeight - vv.height > 120)
    })
  }
  vv.addEventListener('resize', set)
  vv.addEventListener('scroll', set)
  set()
}

/**
 * Zoomer à deux doigts reste possible partout. Sur iPhone, « maximum-scale=1 » empêche seulement
 * la page de zoomer toute seule quand on touche un champ : iOS l'ignore pour le geste.
 */
export function calmInputZoom() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]')
  if (ios && meta) meta.content += ', maximum-scale=1'
}
