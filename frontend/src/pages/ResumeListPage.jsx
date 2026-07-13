import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { AlertTriangle, RefreshCw, UploadCloud, Users } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import ResumeFiltersBar from '../components/resumes/ResumeFiltersBar'
import ResumeTable from '../components/resumes/ResumeTable'
import DeleteConfirmModal from '../components/resumes/DeleteConfirmModal'
import { resumeApi } from '../api/resumeApi'
import { jdApi } from '../api/jdApi'
import { analysisApi } from '../api/analysisApi'
import useDebouncedValue from '../hooks/useDebouncedValue'
import { emitDashboardRefresh } from '../lib/events'

const PAGE_SIZE = 10

const DEFAULT_FILTERS = {
  search: '', skill: '', jobDescriptionId: '', minScore: '', recommendation: '', parsingStatus: '',
}

export default function ResumeListPage() {
  const navigate = useNavigate()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(0)
  const [jobDescriptions, setJobDescriptions] = useState([])
  const [pageData, setPageData] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const debouncedSearch = useDebouncedValue(filters.search, 400)
  const debouncedSkill = useDebouncedValue(filters.skill, 400)
  const scoringEnabled = !!filters.jobDescriptionId

  useEffect(() => {
    jdApi.getAll().then(setJobDescriptions).catch(() => setJobDescriptions([]))
  }, [])

  useEffect(() => {
    setPage(0)
  }, [debouncedSearch, debouncedSkill, filters.jobDescriptionId, filters.minScore, filters.recommendation, filters.parsingStatus])

  const loadResumes = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      if (scoringEnabled) {
        const result = await analysisApi.filter({
          jobDescriptionId: filters.jobDescriptionId,
          minScore: filters.minScore || undefined,
          recommendation: filters.recommendation || undefined,
          page, size: PAGE_SIZE,
        })
        let content = result?.content || []
        if (debouncedSearch) {
          const term = debouncedSearch.toLowerCase()
          content = content.filter(
            (a) => a.candidateName?.toLowerCase().includes(term) || a.candidateEmail?.toLowerCase().includes(term)
          )
        }
        setPageData({
          content: content.map((a) => ({
            id: a.id, resumeId: a.resumeId, candidateName: a.candidateName, email: a.candidateEmail,
            matchScore: a.matchScore, recommendation: a.recommendation, jobTitle: a.jobTitle, createdAt: a.analyzedAt,
          })),
          totalElements: result?.totalElements ?? content.length,
          totalPages: result?.totalPages ?? 1,
        })
      } else {
        const result = await resumeApi.search({
          name: debouncedSearch || undefined, skill: debouncedSkill || undefined, page, size: PAGE_SIZE,
        })
        let content = result?.content || []
        if (filters.parsingStatus) {
          content = content.filter((r) => r.parsingStatus === filters.parsingStatus)
        }
        setPageData({
          content,
          totalElements: result?.totalElements ?? content.length,
          totalPages: result?.totalPages ?? 1,
        })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load resumes. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [scoringEnabled, filters.jobDescriptionId, filters.minScore, filters.recommendation, filters.parsingStatus, debouncedSearch, debouncedSkill, page])

  useEffect(() => {
    loadResumes()
  }, [loadResumes])

  const handleFilterChange = (patch) => setFilters((prev) => ({ ...prev, ...patch }))

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await resumeApi.remove(deleteTarget.id)
      toast.success('Resume deleted')
      emitDashboardRefresh()
      setDeleteTarget(null)
      loadResumes()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete resume')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout title="Resumes">
      <Card className="p-5">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Users className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            All Candidates {pageData.totalElements > 0 && `(${pageData.totalElements})`}
          </CardTitle>
          <Button onClick={() => navigate('/resumes/upload')}>
            <UploadCloud className="h-4 w-4" /> Upload Resumes
          </Button>
        </div>

        <div className="mb-5">
          <ResumeFiltersBar filters={filters} onChange={handleFilterChange} jobDescriptions={jobDescriptions} />
        </div>

        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-400" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{error}</p>
            <Button variant="secondary" size="sm" onClick={loadResumes}>
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-2.5">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : (
          <>
            <ResumeTable
              rows={pageData.content}
              scoringEnabled={scoringEnabled}
              onView={(id) => navigate(`/resumes/${id}`)}
              onDelete={(id) => {
                const row = pageData.content.find((r) => (r.resumeId ?? r.id) === id)
                setDeleteTarget({ id, label: row?.candidateName || 'this resume' })
              }}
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

      <DeleteConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        itemLabel={deleteTarget?.label}
      />
    </DashboardLayout>
  )
}
