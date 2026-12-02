/** Versions des CGU et CGV, à changer (avec la date) à chaque modification. L'app enregistre la version des CGU acceptée. */
export const CGU_VERSION = '1.2'
export const CGV_VERSION = '1.1'
export const LEGAL_UPDATED = '2 décembre 2026'
export const LEGAL_UPDATED_EN = '2 December 2026'

/** Chemins des pages juridiques du site vitrine (version française, qui fait foi). */
export const LEGAL_PATHS = {
  mentions: '/mentions-legales',
  cgu: '/cgu',
  cgv: '/cgv',
  confidentialite: '/confidentialite',
  cookies: '/cookies',
} as const
