import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, XCircle, ScanSearch } from 'lucide-react'
import Button from '../ui/Button'

export default function AnalysisProgressPanel({ running, progress, onCancel }) {
  return (
    <AnimatePresence>
      {running && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className="glass-card mt-4 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                Analyzing {progress.currentName ? `“${progress.currentName}”` : 'resumes'}…
              </p>
              <Button variant="secondary" size="sm" onClick={onCancel}>
                <XCircle className="h-3.5 w-3.5" /> Cancel
              </Button>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                initial={{ width: 0 }}
                animate={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }}
                transition={{ ease: 'easeOut' }}
              />
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
              <ScanSearch className="h-3 w-3" /> {progress.done} of {progress.total} resumes analyzed
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
