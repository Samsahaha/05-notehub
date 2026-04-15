import ReactPaginate from 'react-paginate'
import css from './Pagination.module.css'

interface ReactPaginateChangeEvent {
  selected: number
}

interface PaginationProps {
  pageCount: number
  currentPage: number
  onPageChange: (selectedPage: number) => void
}

function Pagination({ pageCount, currentPage, onPageChange }: PaginationProps) {
  const handlePageChange = ({ selected }: ReactPaginateChangeEvent): void => {
    onPageChange(selected + 1)
  }

  return (
    <ReactPaginate
      pageCount={pageCount}
      forcePage={currentPage - 1}
      onPageChange={handlePageChange}
      containerClassName={css.pagination}
      activeClassName={css.active}
      previousLabel="<"
      nextLabel=">"
      breakLabel="..."
      pageRangeDisplayed={3}
      marginPagesDisplayed={1}
    />
  )
}

export default Pagination
