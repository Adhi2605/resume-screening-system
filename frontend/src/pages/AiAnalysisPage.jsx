import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import {
  ScanSearch, PlayCircle, AlertTriangle, RefreshCw,
  Users, Target, CheckCircle2, XCircle, Clock,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import Pagination from '../components/ui/Pagination'
import StatCard from '../components/dashboard/StatCard'
import JdAndResumeSelector from '../components/analysis/JdAndResumeSelector'
import AnalysisProgressPanel from '../components/analysis/AnalysisProgressPanel'
import AnalysisFiltersBar from '../components/analysis/AnalysisFiltersBar'
import AnalysisResultsTable from '../components/analysis/AnalysisResultsTable'
import BulkActionsBar from '../components/analysis/BulkActionsBar'
import AnalysisDetailModal from '../components/analysis/AnalysisDetailModal'
import { jdApi } from '../api/jdApi'
import { resumeApi } from '../api/resumeApi'
import { analysisApi } from '../api/analysisApi'
import useDebouncedValue from '../hooks/useDebouncedValue'
import { exportAnalysesToCsv, exportAnalysesToPdf } from '../lib/exportUtils'

const PAGE_SIZE = 10
const SUMMARY_SAMPLE_SIZE = 100 // best-effort cap; see loadSummary()

const DEFAULT_FILTERS = { search: '', minScore: 0, recommendation: '', sortBy: 'score' }

export default function AiAnalysisPage() {
  const navigate = useNavigate()

  const [jobDescriptions, setJobDescriptions] = useState([])
  const [selectedJdId, setSelectedJdId] = useState('')

  const [resumesForSelection, setResumesForSelection] = useState([])
  const [resumesLoading, setResumesLoading] = useState(false)
  const [selectionMode, setSelectionMode] = useState('all')
  const [selectedResumeIds, setSelectedResumeIds] = useState(new Set())

  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0, currentName: '' })
  const cancelledRef = useRef(false)

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(0)
  const [pageData, setPageData] = useState({ content: [], totalElements: 0, totalPages: 0 })
  const [tableLoading, setTableLoading] = useState(false)
  const [tableError, setTableError] = useState('')

  const [summary, setSummary] = useState(null)
  const [selectedRowIds, setSelectedRowIds] = useState(new Set())
  const [viewAnalysis, setViewAnalysis] = useState(null)
  const [reanalyzingId, setReanalyzingId] = useState(null)
  const [bulkLoading, setBulkLoading] = useState(null)

  const debouncedSearch = useDebouncedValue(filters.search, 350)

  useEffect(() => {
    jdApi.getAll().then(setJobDescriptions).catch(() => setJobDescriptions([]))
  }, [])

  // Reset dependent state whenever the JD changes.
  useEffect(() => {
    setSelectionMode('all')
    setSelectedResumeIds(new Set())
    setFilters(DEFAULT_FILTERS)
    setPage(0)
    setSelectedRowIds(new Set())

    if (!selectedJdId) {
      setResumesForSelection([])
      setPageData({ content: [], totalElements: 0, totalPages: 0 })
      setSummary(null)
      return
    }

    setResumesLoading(true)
    resumeApi.search({ page: 0, size: SUMMARY_SAMPLE_SIZE })
      .then((r) => setResumesForSelection(r?.content || []))
      .catch(() => setResumesForSelection([]))
      .finally(() => setResumesLoading(false))
  }, [selectedJdId])

  const loadResults = useCallback(async () => {
    if (!selectedJdId) return
    setTableLoading(true)
    setTableError('')
    try {
      const result = await analysisApi.filter({
        jobDescriptionId: selectedJdId,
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
      // Backend always sorts by matchScore desc; re-sort client-side (current page only) for name sort.
      if (filters.sortBy === 'name') {
        content = [...content].sort((a, b) => (a.candidateName || '').localeCompare(b.candidateName || ''))
      }

      setPageData({
        content,
        totalElements: result?.totalElements ?? content.length,
        totalPages: result?.totalPages ?? 1,
      })
    } catch (err) {
      setTableError(err.response?.data?.message || 'Failed to load analysis results. Please try again.')
    } finally {
      setTableLoading(false)
    }
  }, [selectedJdId, filters.minScore, filters.recommendation, filters.sortBy, debouncedSearch, page])

  const loadSummary = useCallback(async () => {
    if (!selectedJdId) return
    try {
      // Best-effort: sample up to SUMMARY_SAMPLE_SIZE analyses for this JD to
      // compute aggregate stats, since there's no dedicated per-JD stats endpoint.
      const result = await analysisApi.filter({ jobDescriptionId: selectedJdId, page: 0, size: SUMMARY_SAMPLE_SIZE })
      const content = result?.content || []
      const total = result?.totalElements ?? content.length
      const avg = content.length
        ? content.reduce((sum, a) => sum + (Number(a.matchScore) || 0), 0) / content.length
        : 0
      setSummary({
        total,
        avgScore: Math.round(avg * 10) / 10,
        shortlisted: content.filter((a) => a.recommendation === 'SHORTLIST').length,
        rejected: content.filter((a) => a.recommendation === 'REJECT').length,
        underReview: content.filter((a) => a.recommendation === 'REVIEW').length,
      })
    } catch {
      setSummary(null)
    }
  }, [selectedJdId])

  useEffect(() => { loadResults() }, [loadResults])
  useEffect(() => { loadSummary() }, [loadSummary])

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setPage(0)
  }

  const toggleResume = (id) => {
    setSelectedResumeIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  const toggleAllResumes = () => {
    setSelectedResumeIds((prev) =>
      prev.size === resumesForSelection.length ? new Set() : new Set(resumesForSelection.map((r) => r.id))
    )
  }

  const handleStartAnalysis = async () => {
    if (!selectedJdId) {
      toast.error('Select a job description first')
      return
    }
    const targetIds = selectionMode === 'all'
      ? resumesForSelection.map((r) => r.id)
      : Array.from(selectedResumeIds)

    if (targetIds.length === 0) {
      toast.error('No resumes to analyze — upload resumes or select at least one')
      return
    }

    cancelledRef.current = false
    setRunning(true)
    setProgress({ done: 0, total: targetIds.length, currentName: '' })

    let succeeded = 0
    for (let i = 0; i < targetIds.length; i++) {
      if (cancelledRef.current) break
      const resumeId = targetIds[i]
      const resume = resumesForSelection.find((r) => r.id === resumeId)
      setProgress((p) => ({ ...p, currentName: resume?.candidateName || resume?.originalFileName || '' }))

      try {
        await analysisApi.runOne(resumeId, selectedJdId)
        succeeded += 1
      } catch {
        // Continue analyzing the rest even if one resume fails.
      }
      setProgress((p) => ({ ...p, done: i + 1 }))
    }

    setRunning(false)
    if (cancelledRef.current) {
      toast(`Analysis cancelled — ${succeeded} of ${targetIds.length} completed`, { icon: '⏹️' })
    } else {
      toast.success(`Analysis complete — ${succeeded} of ${targetIds.length} resumes analyzed`)
    }
    loadResults()
    loadSummary()
  }

  const handleCancel = () => {
    cancelledRef.current = true
    toast('Cancelling after the current resume finishes…', { icon: '⏳' })
  }

  const toggleRow = (id) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  const toggleAllRows = () => {
    setSelectedRowIds((prev) =>
      prev.size === pageData.content.length ? new Set() : new Set(pageData.content.map((r) => r.id))
    )
  }

  const applyBulkRecommendation = async (recommendation) => {
    setBulkLoading(recommendation === 'SHORTLIST' ? 'shortlist' : 'reject')
    try {
      await Promise.all(
        Array.from(selectedRowIds).map((id) => analysisApi.updateRecommendation(id, recommendation))
      )
      toast.success(`${selectedRowIds.size} candidate(s) marked as ${recommendation === 'SHORTLIST' ? 'shortlisted' : 'rejected'}`)
      setSelectedRowIds(new Set())
      loadResults()
      loadSummary()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk update failed')
    } finally {
      setBulkLoading(null)
    }
  }

  const rowsForExport = () =>
    selectedRowIds.size > 0
      ? pageData.content.filter((r) => selectedRowIds.has(r.id))
      : pageData.content

  const handleReanalyze = async (row) => {
    setReanalyzingId(row.id)
    try {
      await analysisApi.runOne(row.resumeId, row.jobDescriptionId)
      toast.success(`Re-analyzed ${row.candidateName || 'candidate'}`)
      loadResults()
      loadSummary()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Re-analysis failed')
    } finally {
      setReanalyzingId(null)
    }
  }

  const handleDownloadReport = async (row) => {
    try {
      const blobUrl = await analysisApi.downloadReportBlob(row.id)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `analysis-report-${row.id}.pdf`
      link.click()
      URL.revokeObjectURL(blobUrl)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not download the report')
    }
  }

  return (
    <DashboardLayout title="AI Analysis">
      {/* Setup card */}
      <Card className="p-5">
        <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <ScanSearch className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          Run AI Analysis
        </CardTitle>

        <JdAndResumeSelector
          jobDescriptions={jobDescriptions}
          selectedJdId={selectedJdId}
          onSelectJd={setSelectedJdId}
          selectionMode={selectionMode}
          onSelectionModeChange={setSelectionMode}
          resumes={resumesForSelection}
          resumesLoading={resumesLoading}
          selectedResumeIds={selectedResumeIds}
          onToggleResume={toggleResume}
          onToggleAll={toggleAllResumes}
        />

        <div className="mt-4 flex justify-end">
          <Button onClick={handleStartAnalysis} loading={running} disabled={running || !selectedJdId}>
            <PlayCircle className="h-4 w-4" /> Start AI Analysis
          </Button>
        </div>

        <AnalysisProgressPanel running={running} progress={progress} onCancel={handleCancel} />
      </Card>

      {!selectedJdId ? (
        <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center text-slate-400">
          <ScanSearch className="h-10 w-10" />
          <p className="text-sm font-medium">Select a job description to view analysis results</p>
        </Card>
      ) : (
        <>
          {/* Summary cards */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard icon={Users} label="Total Candidates" value={summary?.total ?? 0} loading={!summary}
              tint={{ bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400' }} delay={0} />
            <StatCard icon={Target} label="Avg Match Score" value={summary?.avgScore ?? 0} suffix="%" decimals={1} loading={!summary}
              tint={{ bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400' }} delay={0.05} />
            <StatCard icon={CheckCircle2} label="Shortlisted" value={summary?.shortlisted ?? 0} loading={!summary}
              tint={{ bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400' }} delay={0.1} />
            <StatCard icon={XCircle} label="Rejected" value={summary?.rejected ?? 0} loading={!summary}
              tint={{ bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400' }} delay={0.15} />
            <StatCard icon={Clock} label="Under Review" value={summary?.underReview ?? 0} loading={!summary}
              tint={{ bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' }} delay={0.2} />
          </div>

          {/* Results */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Card className="mt-6 p-5">
              <CardTitle className="mb-4 text-slate-700 dark:text-slate-300">
                Analysis Results {pageData.totalElements > 0 && `(${pageData.totalElements})`}
              </CardTitle>

              <div className="mb-4">
                <AnalysisFiltersBar filters={filters} onChange={handleFilterChange} />
              </div>

              <BulkActionsBar
                selectedCount={selectedRowIds.size}
                onClear={() => setSelectedRowIds(new Set())}
                onShortlist={() => applyBulkRecommendation('SHORTLIST')}
                onReject={() => applyBulkRecommendation('REJECT')}
                onExportCsv={() => exportAnalysesToCsv(rowsForExport())}
                onExportPdf={() => exportAnalysesToPdf(rowsForExport())}
                loading={bulkLoading}
              />

              {tableError ? (
                <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                  <AlertTriangle className="h-8 w-8 text-rose-400" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{tableError}</p>
                  <Button variant="secondary" size="sm" onClick={loadResults}>
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </Button>
                </div>
              ) : tableLoading ? (
                <div className="space-y-2.5">
                  {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : (
                <>
                  <AnalysisResultsTable
                    rows={pageData.content}
                    selectedIds={selectedRowIds}
                    onToggleRow={toggleRow}
                    onToggleAll={toggleAllRows}
                    onViewDetails={setViewAnalysis}
                    onDownloadReport={handleDownloadReport}
                    onViewResume={(row) => navigate(`/resumes/${row.resumeId}`)}
                    onReanalyze={handleReanalyze}
                    reanalyzingId={reanalyzingId}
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
          </motion.div>
        </>
      )}

      <AnalysisDetailModal open={!!viewAnalysis} onClose={() => setViewAnalysis(null)} analysis={viewAnalysis} />
    </DashboardLayout>
  )
}
