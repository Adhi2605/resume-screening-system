import { Briefcase } from 'lucide-react'
import Skeleton from '../ui/Skeleton'

export default function JdPerformanceTable({ rows, loading }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <div className="flex h-32 flex-col items-center justify-center gap-2 text-slate-400">
        <Briefcase className="h-7 w-7" />
        <p className="text-sm font-medium">No job description activity yet</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="py-2.5 pr-4 font-medium">Job Title</th>
            <th className="py-2.5 pr-4 font-medium">Analyzed</th>
            <th className="py-2.5 pr-4 font-medium">Avg Score</th>
            <th className="py-2.5 pr-4 font-medium">Shortlisted</th>
            <th className="py-2.5 pr-4 font-medium">Rejected</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((r) => (
            <tr key={r.jobDescriptionId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              <td className="py-2.5 pr-4 font-medium text-slate-800 dark:text-slate-100">{r.title}</td>
              <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{r.analyzed}</td>
              <td className="py-2.5 pr-4 text-slate-500 dark:text-slate-400">{r.avgScore.toFixed(1)}%</td>
              <td className="py-2.5 pr-4 text-emerald-600 dark:text-emerald-400">{r.shortlisted}</td>
              <td className="py-2.5 pr-4 text-rose-600 dark:text-rose-400">{r.rejected}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
