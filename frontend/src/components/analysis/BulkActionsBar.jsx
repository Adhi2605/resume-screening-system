import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, XCircle, FileSpreadsheet, FileDown, X } from 'lucide-react'
import Button from '../ui/Button'

export default function BulkActionsBar({
  selectedCount, onClear, onShortlist, onReject, onExportCsv, onExportPdf, loading,
}) {
  return (
    <AnimatePresence>
      {selectedCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mb-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 dark:border-brand-800 dark:bg-brand-500/10 px-4 py-3"
        >
          <button onClick={onClear} className="flex items-center gap-1.5 text-sm font-medium text-brand-700 dark:text-brand-400">
            <X className="h-4 w-4" /> {selectedCount} selected
          </button>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={onShortlist} loading={loading === 'shortlist'}>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Shortlist Selected
            </Button>
            <Button variant="secondary" size="sm" onClick={onReject} loading={loading === 'reject'}>
              <XCircle className="h-3.5 w-3.5 text-rose-500" /> Reject Selected
            </Button>
            <Button variant="secondary" size="sm" onClick={onExportCsv}>
              <FileSpreadsheet className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={onExportPdf}>
              <FileDown className="h-3.5 w-3.5" /> Export PDF
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
