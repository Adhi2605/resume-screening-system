import { ThumbsUp, ThumbsDown, ListChecks, Mail, Briefcase, Calendar } from 'lucide-react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import ScoreDonut from '../ui/ScoreDonut'
import { formatDate, recommendationBadge } from '../../lib/utils'

function Block({ icon: Icon, tint, label, text }) {
  return (
    <div className="rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5">
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Icon className={`h-3.5 w-3.5 ${tint}`} /> {label}
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-300">{text || '—'}</p>
    </div>
  )
}

export default function AnalysisDetailModal({ open, onClose, analysis }) {
  if (!analysis) return null
  const badge = recommendationBadge(analysis.recommendation)

  return (
    <Modal open={open} onClose={onClose} title="Full Analysis">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-5 rounded-xl border border-slate-200/70 dark:border-slate-800 p-4">
          <ScoreDonut score={Number(analysis.matchScore) || 0} size={72} strokeWidth={7} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-slate-800 dark:text-slate-100">
              {analysis.candidateName || 'Candidate'}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <Mail className="h-3 w-3" /> {analysis.candidateEmail || '—'}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <Briefcase className="h-3 w-3" /> {analysis.jobTitle}
            </p>
            <Badge className={`mt-2 ${badge.className}`}>{badge.label}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Block icon={ListChecks} tint="text-amber-500" label="Missing Skills" text={analysis.missingSkills} />
          <Block icon={ThumbsUp} tint="text-emerald-500" label="Strengths" text={analysis.strengths} />
          <Block icon={ThumbsDown} tint="text-rose-500" label="Weaknesses" text={analysis.weaknesses} />
        </div>

        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar className="h-3 w-3" /> Analyzed on {formatDate(analysis.analyzedAt)}
        </p>
      </div>
    </Modal>
  )
}
