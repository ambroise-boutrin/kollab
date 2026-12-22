import type { TaskStatus } from './types'

/** Demande une nouvelle tâche. Ordinateur : la fiche du tableau. Téléphone : la petite fenêtre, sur toutes les pages. */
export const NEW_TASK = 'kollab:new-task'
/** Une tâche vient d'être créée (son identifiant) : le tableau du téléphone la montre. */
export const TASK_CREATED = 'kollab:task-created'

export const askNewTask = (status?: TaskStatus) => window.dispatchEvent(new CustomEvent(NEW_TASK, { detail: status }))
export const sayCreated = (id: string) => window.dispatchEvent(new CustomEvent(TASK_CREATED, { detail: id }))
