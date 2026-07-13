import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft, User, Mail, Phone, GraduationCap, Briefcase, Wrench,
  Calendar, FileCog, Eye, Trash2, AlertTriangle, RefreshCw,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import DeleteConfirmModal from '../components/resumes/DeleteConfirmModal'
import AnalyzeAgainstJdPanel from '../components/resumes/AnalyzeAgainstJdPanel'
import { resumeApi } from '../api/resumeApi'
import { jdApi } from '../api/jdApi'
import { formatDate } from '../lib/utils'
import { emitDashboardRefresh } from '../lib/events'

const PARSING_BADGE = {
  SUCCESS: { className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Fully Parsed' },
  PARTIAL: { className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', label: 'Partially Parsed' },
  FAILED: { className: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400', label: 'Parsing Failed' },
  PENDING: { className: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400', label: 'Pending' },
}

function DetailField({ icon: Icon, label, value, multiline }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
        <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" />
      </div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
        <p className={`text-sm text-slate-700 dark:text-slate-200 ${multiline ? 'whitespace-pre-line' : 'truncate'}`}>
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

export default function ResumeDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [resume, setResume] = useState(null)
  const [jobDescriptions, setJobDescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewingPdf, setViewingPdf] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [resumeData, jdList] = await Promise.all([
        resumeApi.getById(id),
        jdApi.getAll().catch(() => []),
      ])
      setResume(resumeData)
      setJobDescriptions(jdList || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load this resume. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  const handleViewPdf = async () => {
    setViewingPdf(true)
    try {
      const blobUrl = await resumeApi.viewFile(id)
      window.open(blobUrl, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(err.response?.data?.message || 'The original PDF could not be opened')
    } finally {
      setViewingPdf(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await resumeApi.remove(id)
      toast.success('Resume deleted')
      emitDashboardRefresh()
      navigate('/resumes')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete resume')
      setDeleting(false)
    }
  }

  return (
    <DashboardLayout title="Resume Details">
      <button
        onClick={() => navigate('/resumes')}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to resumes
      </button>

      {error ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{error}</p>
          <Button variant="secondary" size="sm" onClick={load}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2 space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </Card>
          <Card className="p-5 space-y-3">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-32 w-full" />
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Candidate info */}
          <Card className="p-5 lg:col-span-2">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  {resume.candidateName || resume.originalFileName}
                </h2>
                <Badge className={`mt-2 ${PARSING_BADGE[resume.parsingStatus]?.className || PARSING_BADGE.PENDING.className}`}>
                  {PARSING_BADGE[resume.parsingStatus]?.label || resume.parsingStatus}
                </Badge>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button variant="secondary" size="sm" onClick={handleViewPdf} loading={viewingPdf}>
                  <Eye className="h-3.5 w-3.5" /> View PDF
                </Button>
                <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <DetailField icon={User} label="Candidate Name" value={resume.candidateName} />
              <DetailField icon={Mail} label="Email" value={resume.email} />
              <DetailField icon={Phone} label="Phone" value={resume.phone} />
              <DetailField icon={Calendar} label="Uploaded" value={formatDate(resume.createdAt)} />
              <DetailField icon={GraduationCap} label="Education" value={resume.education} multiline />
              <DetailField icon={Briefcase} label="Experience" value={resume.experience} multiline />
              <DetailField icon={Wrench} label="Skills" value={resume.skills} multiline />
              <DetailField icon={FileCog} label="Original File" value={resume.originalFileName} />
            </div>
          </Card>

          {/* AI analysis */}
          <Card className="p-5 lg:col-span-1">
            <CardTitle className="mb-4 text-slate-700 dark:text-slate-300">AI Match Analysis</CardTitle>
            <AnalyzeAgainstJdPanel resumeId={resume.id} jobDescriptions={jobDescriptions} />
          </Card>
        </div>
      )}

      <DeleteConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        itemLabel={resume?.candidateName || 'this resume'}
      />
    </DashboardLayout>
  )
}
