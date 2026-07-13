import { Briefcase, MapPin, Clock, DollarSign, Building2 } from 'lucide-react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'

function MetaItem({ icon: Icon, label }) {
  if (!label) return null
  return (
    <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <Icon className="h-3.5 w-3.5" /> {label}
    </span>
  )
}

export default function JobDescriptionViewModal({ open, onClose, jd }) {
  if (!jd) return null
  return (
    <Modal open={open} onClose={onClose} title={jd.title}>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div className="flex flex-wrap items-center gap-3">
          <Badge className={jd.status === 'DRAFT'
            ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}>
            {jd.status === 'DRAFT' ? 'Draft' : 'Published'}
          </Badge>
          <MetaItem icon={Building2} label={jd.company} />
          <MetaItem icon={MapPin} label={jd.location} />
          <MetaItem icon={Briefcase} label={jd.employmentType} />
          <MetaItem icon={Clock} label={jd.experienceRequired} />
          <MetaItem icon={DollarSign} label={jd.salaryRange} />
        </div>

        {jd.requiredSkills && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Required Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {jd.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean).map((skill) => (
                <Badge key={skill} className="bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Description</p>
          <div
            className="prose prose-sm max-w-none text-slate-600 dark:text-slate-300 dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: jd.description }}
          />
        </div>

        {jd.responsibilities && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Responsibilities</p>
            <div
              className="prose prose-sm max-w-none text-slate-600 dark:text-slate-300 dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: jd.responsibilities }}
            />
          </div>
        )}
      </div>
    </Modal>
  )
}
