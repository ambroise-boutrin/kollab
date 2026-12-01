import type { DocumentItem, Folder, FolderColor, Note } from './types'

/** Couleurs des dossiers : aplats francs, lisibles avec du texte blanc. */
export const FOLDER_COLORS: Record<FolderColor, { hex: string; label: string }> = {
  indigo: { hex: '#5546E0', label: 'Indigo' },
  corail: { hex: '#E0583F', label: 'Corail' },
  bleu: { hex: '#2F6FD0', label: 'Bleu' },
  vert: { hex: '#2E7D4F', label: 'Vert' },
  jaune: { hex: '#C99410', label: 'Jaune' },
  rose: { hex: '#C2417A', label: 'Rose' },
  violet: { hex: '#8250DF', label: 'Violet' },
  gris: { hex: '#5D6275', label: 'Gris' },
}
export const FOLDER_COLOR_ORDER = Object.keys(FOLDER_COLORS) as FolderColor[]

/**
 * Vue des dossiers d'un projet : un document dont le dossier est à la corbeille
 * redevient « pas rangé », un sous-dossier orphelin remonte à la racine.
 */
export function folderTree(folders: Folder[]) {
  const ids = new Set(folders.map((f) => f.id))
  const parentOf = (f: Folder) => (f.parentId && ids.has(f.parentId) && f.parentId !== f.id ? f.parentId : null)
  const childrenOf = (id: string | null) => folders.filter((f) => parentOf(f) === id).sort((a, b) => a.name.localeCompare(b.name, 'fr'))
  const where = (x: Note | DocumentItem) => (x.folderId && ids.has(x.folderId) ? x.folderId : null)
  /** Chemin depuis la racine jusqu'au dossier (inclus). */
  const path = (id: string | null) => {
    const out: Folder[] = []
    let cur = folders.find((f) => f.id === id)
    while (cur && out.length < 20 && !out.includes(cur)) {
      out.unshift(cur)
      const p = parentOf(cur)
      cur = p ? folders.find((f) => f.id === p) : undefined
    }
    return out
  }
  /** Liste à plat, dans l'ordre de l'arbre, avec la profondeur. */
  const flat = () => {
    const out: { folder: Folder; depth: number }[] = []
    const walk = (id: string | null, depth: number) => {
      for (const f of childrenOf(id)) {
        out.push({ folder: f, depth })
        if (depth < 10) walk(f.id, depth + 1)
      }
    }
    walk(null, 0)
    return out
  }
  return { ids, parentOf, childrenOf, where, path, flat }
}
