import { motion } from 'framer-motion'
import { FileText, X, RotateCcw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

function formatBytes(bytes) {
  if (!bytes) return '0 KB'
  const kb = bytes / 1024
  return kb < 1024 ? `${kb.toFixed(0)} KB` : `${(kb / 1024).toFixed(1)} MB`
}

const STATUS_CONFIG = {
  queued: { icon: FileText, className: 'text-slate-400', label: 'Queued' },
  uploading: { icon: Loader2, className: 'text-brand-500 animate-spin', label: 'Uploading…' },
  success: { icon: CheckCircle2, className: 'text-emerald-500', label: 'Uploaded' },
  error: { icon: AlertCircle, className: 'text-rose-500', label: 'Failed' },
}

export default function UploadQueueItem({ item, onRemove, onRetry, progress }) {
  const config = STATUS_CONFIG[item.status] || STATUS_CONFIG.queued
  const Icon = config.icon

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -12 }}
      className="flex items-center gap-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-3"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
        <Icon className={cn('h-4.5 w-4.5', config.className)} size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.file.name}</p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
          <span>{formatBytes(item.file.size)}</span>
          <span>·</span>
          <span className={item.status === 'error' ? 'text-rose-500' : ''}>
            {item.status === 'error' && item.errorMessage ? item.errorMessage : config.label}
          </span>
        </div>
        {item.status === 'uploading' && (
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <motion.div
              className="h-full rounded-full bg-brand-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress ?? 0}%` }}
              transition={{ ease: 'easeOut' }}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {item.status === 'error' && (
          <button
            onClick={() => onRetry(item.id)}
            aria-label="Retry upload"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
        {(item.status === 'queued' || item.status === 'error') && (
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove file"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.li>
  )
}
