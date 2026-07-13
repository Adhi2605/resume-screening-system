import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ScanSearch, Download, RefreshCw, ThumbsUp, ThumbsDown, ListChecks } from 'lucide-react'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import ScoreDonut from '../ui/ScoreDonut'
import { recommendationBadge } from '../../lib/utils'
import { analysisApi } from '../../api/analysisApi'

/**
 * Lets the admin pick a job description, run (or re-run) the AI comparison
 * for this resume against it, and view/download the resulting verdict.
 * Match score is inherently JD-relative, so this doubles as both the
 * "AI Match Score" display and the "Re-analyze Resume" action.
 */
export default function AnalyzeAgainstJdPanel({ resumeId, jobDescriptions }) {
  const [selectedJdId, setSelectedJdId] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [running, setRunning] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const handleRun = async () => {
    if (!selectedJdId) {
      toast.error('Select a job description first')
      return
    }
    setRunning(true)
    try {
      const result = await analysisApi.runOne(resumeId, selectedJdId)
      setAnalysis(result)
      toast.success('AI analysis complete')
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI analysis failed. Please try again.')
    } finally {
      setRunning(false)
    }
  }

  const handleDownloadReport = async () => {
    if (!analysis) return
    setDownloading(true)
    try {
      const blobUrl = await analysisApi.downloadReportBlob(analysis.id)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = `analysis-report-${analysis.id}.pdf`
      link.click()
      URL.revokeObjectURL(blobUrl)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not download the report')
    } finally {
      setDownloading(false)
    }
  }

  const badge = analysis ? recommendationBadge(analysis.recommendation) : null

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          value={selectedJdId}
          onChange={(e) => setSelectedJdId(e.target.value)}
          className="input-field flex-1"
        >
          <option value="">Select a job description…</option>
          {jobDescriptions.map((jd) => (
            <option key={jd.id} value={jd.id}>{jd.title}</option>
          ))}
        </select>
        <Button onClick={handleRun} loading={running} disabled={!selectedJdId}>
          {analysis ? <RefreshCw className="h-4 w-4" /> : <ScanSearch className="h-4 w-4" />}
          {analysis ? 'Re-analyze' : 'Run Analysis'}
        </Button>
      </div>

      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
            <ScoreDonut score={Number(analysis.matchScore) || 0} size={80} strokeWidth={8} />
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-wide text-slate-400">Job Description</p>
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{analysis.jobTitle}</p>
              {badge && <Badge className={`mt-2 ${badge.className}`}>{badge.label}</Badge>}
            </div>
            <Button variant="secondary" size="sm" onClick={handleDownloadReport} loading={downloading}>
              <Download className="h-3.5 w-3.5" /> Download AI Report
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <InfoBlock icon={ListChecks} tint="text-amber-500" label="Missing Skills" text={analysis.missingSkills} />
            <InfoBlock icon={ThumbsUp} tint="text-emerald-500" label="Strengths" text={analysis.strengths} />
            <InfoBlock icon={ThumbsDown} tint="text-rose-500" label="Weaknesses" text={analysis.weaknesses} />
          </div>
        </motion.div>
      )}
    </div>
  )
}

function InfoBlock({ icon: Icon, tint, label, text }) {
  return (
    <div className="rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5">
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Icon className={`h-3.5 w-3.5 ${tint}`} /> {label}
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-300">{text || '—'}</p>
    </div>
  )
}
