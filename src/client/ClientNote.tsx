import Collaboration from '@tiptap/extension-collaboration'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import Image from '@tiptap/extension-image'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle, Color } from '@tiptap/extension-text-style'
import '@fontsource-variable/newsreader'
import { useEffect, useMemo, useState } from 'react'
import * as Y from 'yjs'
import { rpc } from './api'

const fromB64 = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0))
async function loadNote(token: string, id: string): Promise<{ title: string; ystate: string; preview?: string } | null> {
  if (token === 'demo') {
    const { demoClientNote } = await import('../lib/demo')
    return demoClientNote(id)
  }
  return rpc<{ title: string; ystate: string; preview?: string }>('client_view_note', { tok: token, nid: id })
}

/** Un document partagé, ouvert en lecture seule dans une fenêtre au centre. */
export default function ClientNote({ token, id, onClose }: { token: string; id: string; onClose: () => void }) {
  const doc = useMemo(() => new Y.Doc(), [])
  const [title, setTitle] = useState('')
  const [state, setState] = useState<'wait' | 'ok' | 'gone'>('wait')
  // Document sans état Yjs (ancien ou démo) : son texte brut.
  const [fallback, setFallback] = useState('')

  const editor = useEditor(
    {
      editable: false,
      extensions: [
        StarterKit.configure({ undoRedo: false, link: { openOnClick: true } }),
        TaskList,
        TaskItem.configure({ nested: true }),
        TableKit.configure({ table: { resizable: false } }),
        Image,
        Highlight,
        TextStyle,
        Color,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Collaboration.configure({ document: doc }),
      ],
      editorProps: { attributes: { class: 'note-prose' } },
    },
    [doc],
  )

  useEffect(() => {
    let live = true
    loadNote(token, id)
      .then((n) => {
        if (!live) return
        if (!n) return setState('gone')
        setTitle(n.title)
        if (n.ystate) Y.applyUpdate(doc, fromB64(n.ystate))
        else if (n.preview) setFallback(n.preview)
        setState('ok')
      })
      .catch(() => live && setState('gone'))
    return () => {
      live = false
    }
  }, [token, id, doc])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="cv-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cv-note" role="dialog" aria-modal="true" aria-label={title || 'Document'}>
        <div className="cv-note-head">
          <h2>{title || ' '}</h2>
          <button className="cv-close" aria-label="Fermer" onClick={onClose}>×</button>
        </div>
        {state === 'gone' ? (
          <p className="cv-none">Ce document n’est plus partagé.</p>
        ) : fallback ? (
          <div className="note-prose cv-note-body">{fallback.split('\n').filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}</div>
        ) : (
          <EditorContent editor={editor} className="cv-note-body" />
        )}
      </div>
    </div>
  )
}
