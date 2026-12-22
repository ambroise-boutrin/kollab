import type { Task } from './types'

/** Tâche commencée sur ordinateur et pas encore créée : gardée sur l'appareil, projet par projet. */
const key = (groupId: string) => `kollab-tache-brouillon:${groupId}`

export function readTaskDraft(groupId: string): Task | null {
  try {
    const t = JSON.parse(localStorage.getItem(key(groupId)) ?? 'null') as Task | null
    return t && typeof t.title === 'string' && Array.isArray(t.assigneeIds) ? t : null
  } catch {
    return null
  }
}
export function keepTaskDraft(groupId: string, t: Task | null) {
  try {
    if (t && (t.title.trim() || t.description.trim())) localStorage.setItem(key(groupId), JSON.stringify(t))
    else localStorage.removeItem(key(groupId))
  } catch {
    /* stockage indisponible */
  }
}
