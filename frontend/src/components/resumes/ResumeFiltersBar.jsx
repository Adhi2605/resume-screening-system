import { Search, Wrench, Briefcase, Gauge, Tag, FileCog } from 'lucide-react'
import { cn } from '../../lib/utils'

const RECOMMENDATION_OPTIONS = [
  { value: '', label: 'All Recommendations' },
  { value: 'SHORTLIST', label: 'Shortlisted' },
  { value: 'REVIEW', label: 'Under Review' },
  { value: 'REJECT', label: 'Rejected' },
]

const SCORE_OPTIONS = [
  { value: '', label: 'Any Score' },
  { value: '70', label: '70%+' },
  { value: '50', label: '50%+' },
  { value: '30', label: '30%+' },
]

const PARSING_STATUS_OPTIONS = [
  { value: '', label: 'All Parsing Status' },
  { value: 'SUCCESS', label: 'Fully Parsed' },
  { value: 'PARTIAL', label: 'Partially Parsed' },
  { value: 'FAILED', label: 'Failed' },
]

const selectClass =
  'input-field pl-9 pr-8 py-2 text-sm appearance-none bg-no-repeat bg-[right_0.6rem_center] bg-[length:14px]'

export default function ResumeFiltersBar({
  filters, onChange, jobDescriptions,
}) {
  const { search, skill, jobDescriptionId, minScore, recommendation, parsingStatus } = filters
  const scoringEnabled = !!jobDescriptionId

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search by candidate name…"
            className="input-field pl-10"
          />
        </div>
        <div className="relative sm:w-56">
          <Wrench className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={skill}
            onChange={(e) => onChange({ skill: e.target.value })}
            placeholder="Filter by skill…"
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={jobDescriptionId}
            onChange={(e) => onChange({ jobDescriptionId: e.target.value })}
            className={cn(selectClass, 'w-56')}
          >
            <option value="">No job description selected</option>
            {jobDescriptions.map((jd) => (
              <option key={jd.id} value={jd.id}>{jd.title}</option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Gauge className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={minScore}
            onChange={(e) => onChange({ minScore: e.target.value })}
            disabled={!scoringEnabled}
            className={cn(selectClass, 'w-36', !scoringEnabled && 'opacity-50 cursor-not-allowed')}
          >
            {SCORE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="relative">
          <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={recommendation}
            onChange={(e) => onChange({ recommendation: e.target.value })}
            disabled={!scoringEnabled}
            className={cn(selectClass, 'w-48', !scoringEnabled && 'opacity-50 cursor-not-allowed')}
          >
            {RECOMMENDATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="relative">
          <FileCog className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={parsingStatus}
            onChange={(e) => onChange({ parsingStatus: e.target.value })}
            className={cn(selectClass, 'w-48')}
          >
            {PARSING_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {!scoringEnabled && (
        <p className="text-xs text-slate-400">
          Select a job description above to unlock match-score and recommendation filters, since scores are calculated per job.
        </p>
      )}
    </div>
  )
}
