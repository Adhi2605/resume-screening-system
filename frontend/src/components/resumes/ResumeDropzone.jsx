import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { UploadCloud, FileText } from 'lucide-react'
import { cn } from '../../lib/utils'

const MAX_SIZE_BYTES = 15 * 1024 * 1024 // matches backend app.servlet.multipart.max-file-size

export default function ResumeDropzone({ onFilesAdded }) {
  const [rejectionMessage, setRejectionMessage] = useState('')

  const onDrop = useCallback((accepted, rejected) => {
    setRejectionMessage('')
    if (rejected?.length) {
      const reasons = rejected.map((r) => r.errors?.[0]?.code)
      if (reasons.includes('file-too-large')) {
        setRejectionMessage('Some files exceed the 15MB size limit and were skipped.')
      } else if (reasons.includes('file-invalid-type')) {
        setRejectionMessage('Only PDF files are supported — non-PDF files were skipped.')
      } else {
        setRejectionMessage('Some files could not be added.')
      }
    }
    if (accepted?.length) onFilesAdded(accepted)
  }, [onFilesAdded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_SIZE_BYTES,
    multiple: true,
  })

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          'relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition',
          isDragActive
            ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10'
            : 'border-slate-300 dark:border-slate-700 bg-white/40 dark:bg-slate-900/30 hover:border-brand-400 hover:bg-brand-50/30 dark:hover:bg-brand-500/5'
        )}
      >
        <input {...getInputProps()} />
        <motion.div
          animate={{ y: isDragActive ? -4 : 0, scale: isDragActive ? 1.05 : 1 }}
          transition={{ duration: 0.2 }}
          className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/25"
        >
          {isDragActive ? <FileText className="h-6 w-6" /> : <UploadCloud className="h-6 w-6" />}
        </motion.div>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {isDragActive ? 'Drop resumes here' : 'Drag & drop resume PDFs here'}
        </p>
        <p className="mt-1 text-xs text-slate-400">or click to browse from your computer</p>
        <p className="mt-3 text-[11px] text-slate-400">PDF only · up to 15MB per file · multiple files supported</p>
      </div>

      {rejectionMessage && (
        <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{rejectionMessage}</p>
      )}
    </div>
  )
}
