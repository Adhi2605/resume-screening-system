import { motion } from 'framer-motion'
import { FileSpreadsheet, FileDown, Printer } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Button from '../ui/Button'

export default function ReportCard({ title, description, onExportCsv, onExportPdf, onPrint, delay = 0, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay }}>
      <Card className="p-5" data-report-card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-slate-700 dark:text-slate-300">{title}</CardTitle>
            {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
          </div>
          <div className="flex shrink-0 gap-1.5 no-print">
            {onExportCsv && (
              <Button variant="secondary" size="sm" onClick={onExportCsv}>
                <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
              </Button>
            )}
            {onExportPdf && (
              <Button variant="secondary" size="sm" onClick={onExportPdf}>
                <FileDown className="h-3.5 w-3.5" /> PDF
              </Button>
            )}
            {onPrint && (
              <Button variant="secondary" size="sm" onClick={onPrint}>
                <Printer className="h-3.5 w-3.5" /> Print
              </Button>
            )}
          </div>
        </div>
        {children}
      </Card>
    </motion.div>
  )
}
