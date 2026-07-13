import { Briefcase, ListChecks, CheckSquare, Square } from 'lucide-react'
import Skeleton from '../ui/Skeleton'
import { cn } from '../../lib/utils'

export default function JdAndResumeSelector({
  jobDescriptions, selectedJdId, onSelectJd,
  selectionMode, onSelectionModeChange,
  resumes, resumesLoading, selectedResumeIds, onToggleResume, onToggleAll,
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Briefcase className="h-3.5 w-3.5 text-slate-400" /> Job Description
        </label>
        <select value={selectedJdId} onChange={(e) => onSelectJd(e.target.value)} className="input-field">
          <option value="">Select a job description…</option>
          {jobDescriptions.map((jd) => (
            <option key={jd.id} value={jd.id}>{jd.title}</option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
          <ListChecks className="h-3.5 w-3.5 text-slate-400" /> Resumes to Analyze
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => onSelectionModeChange('all')}
            className={cn(
              'flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition',
              selectionMode === 'all'
                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
            )}
          >
            All Uploaded Resumes
          </button>
          <button
            onClick={() => onSelectionModeChange('selected')}
            className={cn(
              'flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition',
              selectionMode === 'selected'
                ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
            )}
          >
            Selected Resumes
          </button>
        </div>
      </div>

      {selectionMode === 'selected' && (
        <div className="rounded-xl border border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-3 py-2">
            <span className="text-xs text-slate-400">{selectedResumeIds.size} of {resumes.length} selected</span>
            <button onClick={onToggleAll} className="text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline">
              {selectedResumeIds.size === resumes.length ? 'Clear all' : 'Select all'}
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto p-1.5">
            {resumesLoading ? (
              <div className="space-y-1.5 p-1.5">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}
              </div>
            ) : resumes.length === 0 ? (
              <p className="p-4 text-center text-xs text-slate-400">No resumes uploaded yet</p>
            ) : (
              resumes.map((r) => {
                const checked = selectedResumeIds.has(r.id)
                return (
                  <button
                    key={r.id}
                    onClick={() => onToggleResume(r.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    {checked ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                    )}
                    <span className="truncate text-slate-700 dark:text-slate-200">
                      {r.candidateName || r.originalFileName}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
