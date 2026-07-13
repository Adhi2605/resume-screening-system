import { motion } from 'framer-motion'
import { Eye, Download, FileText, RefreshCw, CheckSquare, Square, ScanSearch } from 'lucide-react'
import Badge from '../ui/Badge'
import ScoreDonut from '../ui/ScoreDonut'
import { formatDate, recommendationBadge } from '../../lib/utils'

function truncate(text, max = 60) {
  if (!text) return '—'
  return text.length > max ? `${text.slice(0, max)}…` : text
}

export default function AnalysisResultsTable({
  rows, selectedIds, onToggleRow, onToggleAll,
  onViewDetails, onDownloadReport, onViewResume, onReanalyze, reanalyzingId,
}) {
  if (rows.length === 0) {
    return (
      <div className="flex h-48 flex-col items-center justify-center gap-2 text-slate-400">
        <ScanSearch className="h-8 w-8" />
        <p className="text-sm font-medium">No analysis results yet</p>
        <p className="text-xs">Run an analysis above to see match scores here</p>
      </div>
    )
  }

  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id))

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="w-8 py-3 pr-2">
              <button onClick={onToggleAll} aria-label="Select all rows">
                {allSelected ? (
                  <CheckSquare className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                ) : (
                  <Square className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                )}
              </button>
            </th>
            <th className="py-3 pr-4 font-medium">Candidate</th>
            <th className="py-3 pr-4 font-medium">Job Title</th>
            <th className="py-3 pr-4 font-medium">Match Score</th>
            <th className="py-3 pr-4 font-medium">Recommendation</th>
            <th className="py-3 pr-4 font-medium">Missing Skills</th>
            <th className="py-3 pr-4 font-medium">Analyzed</th>
            <th className="py-3 pr-4 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row, i) => {
            const badge = recommendationBadge(row.recommendation)
            const checked = selectedIds.has(row.id)
            return (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.3) }}
                className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="py-3 pr-2">
                  <button onClick={() => onToggleRow(row.id)} aria-label="Select row">
                    {checked ? (
                      <CheckSquare className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-300 dark:text-slate-600" />
                    )}
                  </button>
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium text-slate-800 dark:text-slate-100">{row.candidateName || 'Candidate'}</p>
                  <p className="text-xs text-slate-400">{row.candidateEmail}</p>
                </td>
                <td className="max-w-[160px] py-3 pr-4">
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{row.jobTitle}</p>
                </td>
                <td className="py-3 pr-4">
                  <ScoreDonut score={Number(row.matchScore) || 0} size={44} strokeWidth={5} />
                </td>
                <td className="py-3 pr-4">
                  <Badge className={badge.className}>{badge.label}</Badge>
                </td>
                <td className="max-w-[200px] py-3 pr-4">
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={row.missingSkills}>
                    {truncate(row.missingSkills, 50)}
                  </p>
                </td>
                <td className="py-3 pr-4 text-xs text-slate-400">{formatDate(row.analyzedAt)}</td>
                <td className="py-3 pr-4">
                  <div className="flex justify-end gap-1 opacity-80 group-hover:opacity-100">
                    <button onClick={() => onViewDetails(row)} aria-label="View full analysis"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button onClick={() => onDownloadReport(row)} aria-label="Download AI report"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20">
                      <Download className="h-4 w-4" />
                    </button>
                    <button onClick={() => onViewResume(row)} aria-label="View resume"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800">
                      <FileText className="h-4 w-4" />
                    </button>
                    <button onClick={() => onReanalyze(row)} aria-label="Re-analyze"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20">
                      <RefreshCw className={`h-4 w-4 ${reanalyzingId === row.id ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
