import type { MouseEvent } from 'react'
import type { Note } from '../../types/note'
import css from './NoteList.module.css'

interface NoteListProps {
  notes: Note[]
  onDelete: (noteId: string) => void
}

function NoteList({ notes, onDelete }: NoteListProps) {
  const handleDeleteClick = (event: MouseEvent<HTMLButtonElement>): void => {
    const noteId = event.currentTarget.dataset.noteid

    if (noteId) {
      onDelete(noteId)
    }
  }

  return (
    <ul className={css.list}>
      {notes.map((note) => (
        <li key={note.id} className={css.listItem}>
          <h2 className={css.title}>{note.title}</h2>
          <p className={css.content}>{note.content}</p>
          <div className={css.footer}>
            <span className={css.tag}>{note.tag}</span>
            <button
              className={css.button}
              type="button"
              data-noteid={note.id}
              onClick={handleDeleteClick}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default NoteList
