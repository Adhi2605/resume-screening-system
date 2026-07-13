import { Calendar, Briefcase, Gauge, Tag } from 'lucide-react'

const RECOMMENDATION_OPTIONS = [
  { value: '', label: 'All Recommendations' },
  { value: 'SHORTLIST', label: 'Shortlisted' },
  { value: 'REVIEW', label: 'Under Review' },
  { value: 'REJECT', label: 'Rejected' },
]

export default function ReportFiltersBar({ filters, onChange, jobDescriptions }) {
  const { dateFrom, dateTo, jobDescriptionId, minScore, recommendation } = filters

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5" /> From
        </label>
        <input type="date" value={dateFrom} onChange={(e) => onChange({ dateFrom: e.target.value })} className="input-field" />
      </div>
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Calendar className="h-3.5 w-3.5" /> To
        </label>
        <input type="date" value={dateTo} onChange={(e) => onChange({ dateTo: e.target.value })} className="input-field" />
      </div>
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Briefcase className="h-3.5 w-3.5" /> Job Description
        </label>
        <select value={jobDescriptionId} onChange={(e) => onChange({ jobDescriptionId: e.target.value })} className="input-field">
          <option value="">All Job Descriptions</option>
          {jobDescriptions.map((jd) => <option key={jd.id} value={jd.id}>{jd.title}</option>)}
        </select>
      </div>
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Gauge className="h-3.5 w-3.5" /> Min Score ({minScore}%)
        </label>
        <input
          type="range" min={0} max={100} step={5} value={minScore}
          onChange={(e) => onChange({ minScore: Number(e.target.value) })}
          className="mt-2.5 w-full accent-brand-600"
        />
      </div>
      <div>
        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Tag className="h-3.5 w-3.5" /> Recommendation
        </label>
        <select value={recommendation} onChange={(e) => onChange({ recommendation: e.target.value })} className="input-field">
          {RECOMMENDATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    </div>
  )
}
