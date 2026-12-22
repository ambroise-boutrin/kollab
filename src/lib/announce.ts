import type { Backend } from './backend'

/**
 * Annonce une tâche terminée sur Discord une fois le temps d'annuler passé.
 * Renvoie de quoi la retenir. Si l'app se ferme entre-temps, l'annonce part tout de suite.
 */
export function announceDone(backend: Backend, taskTitle: string): () => void {
  let left = true
  const stop = () => {
    left = false
    clearTimeout(timer)
    window.removeEventListener('pagehide', send)
  }
  const send = () => {
    if (!left) return
    stop()
    void backend.notifyDiscord({ type: 'task_done', taskTitle })
  }
  const timer = setTimeout(send, 7500)
  window.addEventListener('pagehide', send)
  return stop
}
