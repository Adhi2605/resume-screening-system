import { motion } from 'framer-motion'
import { User, Mail, Phone, GraduationCap, Briefcase, Wrench, CheckCircle2, AlertTriangle } from 'lucide-react'
import Badge from '../ui/Badge'

const STATUS_STYLES = {
  SUCCESS: { className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Fully Parsed' },
  PARTIAL: { className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', label: 'Partially Parsed' },
  FAILED: { className: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400', label: 'Parsing Failed' },
}

function Field({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-slate-400">{label}</p>
        <p className="truncate text-sm text-slate-700 dark:text-slate-200">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function ExtractedInfoCard({ resume, delay = 0 }) {
  const statusStyle = STATUS_STYLES[resume.parsingStatus] || STATUS_STYLES.PARTIAL
  const isFailed = resume.parsingStatus === 'FAILED'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="glass-card p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isFailed ? (
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          )}
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {resume.candidateName || resume.originalFileName}
          </p>
        </div>
        <Badge className={statusStyle.className}>{statusStyle.label}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field icon={User} label="Candidate" value={resume.candidateName} />
        <Field icon={Mail} label="Email" value={resume.email} />
        <Field icon={Phone} label="Phone" value={resume.phone} />
        <Field icon={GraduationCap} label="Education" value={resume.education} />
        <Field icon={Briefcase} label="Experience" value={resume.experience} />
        <Field icon={Wrench} label="Skills" value={resume.skills} />
      </div>
    </motion.div>
  )
}
