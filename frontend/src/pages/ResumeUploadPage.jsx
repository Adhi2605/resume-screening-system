import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { UploadCloud, Inbox, FileStack, ListChecks } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card, CardTitle } from '../components/ui/Card'
import Skeleton from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import ResumeDropzone from '../components/resumes/ResumeDropzone'
import UploadQueueItem from '../components/resumes/UploadQueueItem'
import ExtractedInfoCard from '../components/resumes/ExtractedInfoCard'
import { resumeApi } from '../api/resumeApi'
import { emitDashboardRefresh } from '../lib/events'

let idCounter = 0
const nextId = () => `file-${Date.now()}-${idCounter++}`

export default function ResumeUploadPage() {
  const [queue, setQueue] = useState([])
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadedResumes, setUploadedResumes] = useState([])
  const [summary, setSummary] = useState(null)

  const queuedItems = useMemo(() => queue.filter((i) => i.status === 'queued'), [queue])
  const hasSubmittable = queuedItems.length > 0

  const handleFilesAdded = useCallback((files) => {
    setQueue((prev) => {
      const existingKeys = new Set(prev.map((i) => `${i.file.name}-${i.file.size}`))
      const additions = files
        .filter((f) => !existingKeys.has(`${f.name}-${f.size}`))
        .map((file) => ({ id: nextId(), file, status: 'queued', errorMessage: null }))
      if (additions.length < files.length) {
        toast('Some duplicate files were skipped', { icon: '⚠️' })
      }
      return [...prev, ...additions]
    })
    setSummary(null)
  }, [])

  const handleRemove = useCallback((id) => {
    setQueue((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const runUpload = useCallback(async (itemsToUpload) => {
    if (itemsToUpload.length === 0) return

    const ids = new Set(itemsToUpload.map((i) => i.id))
    setQueue((prev) => prev.map((i) => (ids.has(i.id) ? { ...i, status: 'uploading', errorMessage: null } : i)))
    setIsSubmitting(true)
    setUploadProgress(0)

    try {
      const files = itemsToUpload.map((i) => i.file)
      const results = await resumeApi.upload(files, setUploadProgress)

      setQueue((prev) =>
        prev.map((item, _idx) => {
          const localIdx = itemsToUpload.findIndex((i) => i.id === item.id)
          if (localIdx === -1) return item
          const result = results[localIdx]
          return result
            ? { ...item, status: 'success', resumeResponse: result }
            : { ...item, status: 'error', errorMessage: 'No result returned' }
        })
      )

      const successResults = results.filter(Boolean)
      setUploadedResumes((prev) => [...successResults, ...prev])
      setSummary({ total: itemsToUpload.length, succeeded: successResults.length, failed: itemsToUpload.length - successResults.length })

      toast.success(`${successResults.length} resume(s) uploaded and parsed successfully`)
      emitDashboardRefresh()
    } catch (err) {
      const message = err.response?.data?.message || 'Upload failed. Please check your connection and try again.'
      setQueue((prev) => prev.map((i) => (ids.has(i.id) ? { ...i, status: 'error', errorMessage: message } : i)))
      setSummary({ total: itemsToUpload.length, succeeded: 0, failed: itemsToUpload.length })
      toast.error(message)
    } finally {
      setIsSubmitting(false)
      setUploadProgress(0)
    }
  }, [])

  const handleSubmitAll = () => runUpload(queuedItems)

  const handleRetry = useCallback((id) => {
    const item = queue.find((i) => i.id === id)
    if (item) runUpload([item])
  }, [queue, runUpload])

  const handleClearCompleted = () => {
    setQueue((prev) => prev.filter((i) => i.status !== 'success'))
  }

  return (
    <DashboardLayout title="Upload Resumes">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: upload area + queue */}
        <div className="lg:col-span-3 space-y-5">
          <Card className="p-5">
            <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <UploadCloud className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Upload Resumes
            </CardTitle>
            <ResumeDropzone onFilesAdded={handleFilesAdded} />
          </Card>

          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <FileStack className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Upload Queue {queue.length > 0 && `(${queue.length})`}
              </CardTitle>
              {queue.some((i) => i.status === 'success') && (
                <button
                  onClick={handleClearCompleted}
                  className="text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Clear completed
                </button>
              )}
            </div>

            {queue.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
                <Inbox className="h-8 w-8" />
                <p className="text-sm font-medium">No files selected yet</p>
                <p className="text-xs">Drag files above or browse to add resumes</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {queue.map((item) => (
                    <UploadQueueItem
                      key={item.id}
                      item={item}
                      progress={item.status === 'uploading' ? uploadProgress : 0}
                      onRemove={handleRemove}
                      onRetry={handleRetry}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {hasSubmittable && (
              <div className="mt-4 flex justify-end">
                <Button onClick={handleSubmitAll} loading={isSubmitting}>
                  {isSubmitting ? 'Uploading…' : `Upload ${queuedItems.length} file${queuedItems.length > 1 ? 's' : ''}`}
                </Button>
              </div>
            )}
          </Card>

          {summary && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card flex items-center gap-4 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/10">
                <ListChecks className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div className="text-sm">
                <p className="font-semibold text-slate-800 dark:text-slate-100">Upload summary</p>
                <p className="text-slate-500 dark:text-slate-400">
                  {summary.succeeded} succeeded · {summary.failed} failed · {summary.total} total
                </p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: extracted candidate info */}
        <div className="lg:col-span-2">
          <Card className="p-5">
            <CardTitle className="mb-4 text-slate-700 dark:text-slate-300">Extracted Candidate Info</CardTitle>

            {isSubmitting ? (
              <div className="space-y-3">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            ) : uploadedResumes.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
                <FileStack className="h-8 w-8" />
                <p className="text-sm font-medium">Nothing parsed yet</p>
                <p className="text-xs">Upload resumes to see extracted details here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {uploadedResumes.map((resume, i) => (
                  <ExtractedInfoCard key={resume.id ?? i} resume={resume} delay={i * 0.05} />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
