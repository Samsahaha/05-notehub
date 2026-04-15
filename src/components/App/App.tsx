import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useDebouncedCallback } from 'use-debounce'
import Modal from '../Modal/Modal'
import NoteForm from '../NoteForm/NoteForm'
import NoteList from '../NoteList/NoteList'
import Pagination from '../Pagination/Pagination'
import SearchBox from '../SearchBox/SearchBox'
import {
  createNote,
  deleteNote,
  fetchNotes,
} from '../../services/noteService'
import type { CreateNotePayload } from '../../services/noteService'
import css from './App.module.css'

const PER_PAGE = 12

function App() {
  const queryClient = useQueryClient()

  const [currentPage, setCurrentPage] = useState<number>(1)
  const [searchInput, setSearchInput] = useState<string>('')
  const [searchValue, setSearchValue] = useState<string>('')
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setSearchValue(value)
    setCurrentPage(1)
  }, 400)

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ['notes', currentPage, searchValue],
    queryFn: () =>
      fetchNotes({
        page: currentPage,
        perPage: PER_PAGE,
        search: searchValue,
      }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

  const notes = data?.notes ?? []
  const totalPages = data?.totalPages ?? 1
  const effectiveCurrentPage = Math.min(currentPage, totalPages)

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => {
      if (notes.length === 1 && currentPage > 1) {
        setCurrentPage((prevPage) => prevPage - 1)
      }
      queryClient.invalidateQueries({ queryKey: ['notes'] })
    },
  })

  const createNoteMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] })
      setIsModalOpen(false)
      setCurrentPage(1)
    },
  })

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const nextValue = event.target.value
    setSearchInput(nextValue)
    debouncedSearch(nextValue)
  }

  const handleNoteDelete = (noteId: string): void => {
    deleteNoteMutation.mutate(noteId)
  }

  const handleCreateNote = async (values: CreateNotePayload): Promise<void> => {
    await createNoteMutation.mutateAsync(values)
  }

  const headerStatusText = useMemo(() => {
    if (isFetching && !isLoading) {
      return 'Updating notes...'
    }
    return null
  }, [isFetching, isLoading])

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />
        {totalPages > 1 && (
          <Pagination
            pageCount={totalPages}
            currentPage={effectiveCurrentPage}
            onPageChange={setCurrentPage}
          />
        )}
        <button
          className={css.button}
          type="button"
          onClick={() => setIsModalOpen(true)}
        >
          Create note +
        </button>
      </header>

      {headerStatusText && <p className={css.status}>{headerStatusText}</p>}
      {isLoading && <p className={css.status}>Loading notes...</p>}
      {isError && <p className={css.status}>Error: {(error as Error).message}</p>}
      {!isLoading && !isError && notes.length > 0 && (
        <NoteList notes={notes} onDelete={handleNoteDelete} />
      )}

      {isModalOpen && (
        <Modal onClose={() => setIsModalOpen(false)}>
          <NoteForm onCancel={() => setIsModalOpen(false)} onSubmit={handleCreateNote} />
        </Modal>
      )}
    </div>
  )
}

export default App
