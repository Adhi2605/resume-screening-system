import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/utils'

/** Zero-indexed pagination control matching Spring Data's Page<T> shape. */
export default function Pagination({ page, totalPages, totalElements, pageSize, onPageChange }) {
  if (totalPages <= 1) return null

  const from = page * pageSize + 1
  const to = Math.min((page + 1) * pageSize, totalElements)

  const pageNumbers = () => {
    const nums = []
    const start = Math.max(0, Math.min(page - 2, totalPages - 5))
    const end = Math.min(totalPages, start + 5)
    for (let i = start; i < end; i++) nums.push(i)
    return nums
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 sm:flex-row">
      <p className="text-xs text-slate-400">
        Showing <span className="font-medium text-slate-600 dark:text-slate-300">{from}-{to}</span> of{' '}
        <span className="font-medium text-slate-600 dark:text-slate-300">{totalElements}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pageNumbers().map((n) => (
          <button
            key={n}
            onClick={() => onPageChange(n)}
            className={cn(
              'h-8 w-8 rounded-lg text-xs font-medium transition',
              n === page
                ? 'bg-brand-600 text-white'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            )}
          >
            {n + 1}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
