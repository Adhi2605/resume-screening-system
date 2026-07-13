import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AlertTriangle, Briefcase, Plus, RefreshCw, Search } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import JobDescriptionTable from '../components/jd/JobDescriptionTable'
import JobDescriptionViewModal from '../components/jd/JobDescriptionViewModal'
import DeleteConfirmModal from '../components/resumes/DeleteConfirmModal'
import { jdApi } from '../api/jdApi'
import useDebouncedValue from '../hooks/useDebouncedValue'

const PAGE_SIZE = 8

export default function JobDescriptionListPage() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageData, setPageData] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewTarget, setViewTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const debouncedSearch = useDebouncedValue(search, 400)

  useEffect(() => { setPage(0) }, [debouncedSearch])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await jdApi.search({ search: debouncedSearch || undefined, page, size: PAGE_SIZE })
      setPageData({
        content: result?.content || [],
        totalElements: result?.totalElements ?? 0,
        totalPages: result?.totalPages ?? 0,
      })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job descriptions. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, page])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await jdApi.remove(deleteTarget.id)
      toast.success('Job description deleted')
      setDeleteTarget(null)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete job description')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout title="Job Descriptions">
      <Card className="p-5">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Briefcase className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            Job Descriptions {pageData.totalElements > 0 && `(${pageData.totalElements})`}
          </CardTitle>
          <Button onClick={() => navigate('/job-descriptions/new')}>
            <Plus className="h-4 w-4" /> Create New
          </Button>
        </div>

        <div className="relative mb-5 max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or company…"
            className="input-field pl-10"
          />
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{error}</p>
            <Button variant="secondary" size="sm" onClick={load}>
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : (
          <>
            <JobDescriptionTable
              rows={pageData.content}
              onView={(id) => setViewTarget(pageData.content.find((jd) => jd.id === id))}
              onEdit={(id) => navigate(`/job-descriptions/${id}/edit`)}
              onDelete={setDeleteTarget}
            />
            <div className="mt-4">
              <Pagination
                page={page}
                totalPages={pageData.totalPages}
                totalElements={pageData.totalElements}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </Card>

      <JobDescriptionViewModal open={!!viewTarget} onClose={() => setViewTarget(null)} jd={viewTarget} />

      <DeleteConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        itemLabel={deleteTarget?.title}
        title="Delete job description"
        description="This will remove the job posting. Existing AI analyses linked to it will be preserved."
        confirmLabel="Delete job description"
      />
    </DashboardLayout>
  )
}
