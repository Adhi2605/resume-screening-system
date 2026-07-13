import { Search, Tag, ArrowUpDown } from 'lucide-react'

const RECOMMENDATION_OPTIONS = [
  { value: '', label: 'All Recommendations' },
  { value: 'SHORTLIST', label: 'Shortlisted' },
  { value: 'REVIEW', label: 'Under Review' },
  { value: 'REJECT', label: 'Rejected' },
]

const SORT_OPTIONS = [
  { value: 'score', label: 'Sort by Match Score' },
  { value: 'name', label: 'Sort by Candidate Name' },
]

export default function AnalysisFiltersBar({ filters, onChange }) {
  const { search, minScore, recommendation, sortBy } = filters

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search candidate name or email…"
            className="input-field pl-10"
          />
        </div>

        <div className="relative sm:w-52">
          <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={recommendation}
            onChange={(e) => onChange({ recommendation: e.target.value })}
            className="input-field pl-9"
          >
            {RECOMMENDATION_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="relative sm:w-56">
          <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => onChange({ sortBy: e.target.value })}
            className="input-field pl-9"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
          <span>Minimum Match Score</span>
          <span className="font-medium text-slate-600 dark:text-slate-300">{minScore}%</span>
        </div>
        <input
          type="range" min={0} max={100} step={5}
          value={minScore}
          onChange={(e) => onChange({ minScore: Number(e.target.value) })}
          className="w-full accent-brand-600"
        />
      </div>
    </div>
  )
}
