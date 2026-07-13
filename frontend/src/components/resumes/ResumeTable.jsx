import { motion } from 'framer-motion'
import { Eye, Trash2, Mail, FileText } from 'lucide-react'
import Badge from '../ui/Badge'
import ScoreDonut from '../ui/ScoreDonut'
import { formatDate, recommendationBadge } from '../../lib/utils'

const PARSING_BADGE = {
  SUCCESS: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  PARTIAL: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  FAILED: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  PENDING: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
}

export default function ResumeTable({ rows, scoringEnabled, onView, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="py-3 pr-4 font-medium">Candidate</th>
            <th className="py-3 pr-4 font-medium">{scoringEnabled ? 'Job Title' : 'Skills'}</th>
            {scoringEnabled ? (
              <>
                <th className="py-3 pr-4 font-medium">Match Score</th>
                <th className="py-3 pr-4 font-medium">Recommendation</th>
              </>
            ) : (
              <th className="py-3 pr-4 font-medium">Parsing Status</th>
            )}
            <th className="py-3 pr-4 font-medium">Uploaded</th>
            <th className="py-3 pr-4 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row, i) => {
            const badge = row.recommendation ? recommendationBadge(row.recommendation) : null
            return (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.3) }}
                className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="py-3 pr-4">
                  <p className="font-medium text-slate-800 dark:text-slate-100">
                    {row.candidateName || row.originalFileName || 'Unnamed candidate'}
                  </p>
                  {row.email && (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                      <Mail className="h-3 w-3" /> {row.email}
                    </p>
                  )}
                </td>
                <td className="max-w-[220px] py-3 pr-4">
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={scoringEnabled ? row.jobTitle : row.skills}>
                    {(scoringEnabled ? row.jobTitle : row.skills) || '—'}
                  </p>
                </td>

                {scoringEnabled ? (
                  <>
                    <td className="py-3 pr-4">
                      <ScoreDonut score={Number(row.matchScore) || 0} size={44} strokeWidth={5} />
                    </td>
                    <td className="py-3 pr-4">
                      {badge && <Badge className={badge.className}>{badge.label}</Badge>}
                    </td>
                  </>
                ) : (
                  <td className="py-3 pr-4">
                    <Badge className={PARSING_BADGE[row.parsingStatus] || PARSING_BADGE.PENDING}>
                      {row.parsingStatus}
                    </Badge>
                  </td>
                )}

                <td className="py-3 pr-4 text-xs text-slate-400">{formatDate(row.createdAt)}</td>

                <td className="py-3 pr-4">
                  <div className="flex justify-end gap-1 opacity-80 group-hover:opacity-100">
                    <button
                      onClick={() => onView(row.resumeId ?? row.id)}
                      aria-label="View resume details"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(row.resumeId ?? row.id)}
                      aria-label="Delete resume"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>

      {rows.length === 0 && (
        <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
          <FileText className="h-8 w-8" />
          <p className="text-sm font-medium">No resumes match these filters</p>
        </div>
      )}
    </div>
  )
}
