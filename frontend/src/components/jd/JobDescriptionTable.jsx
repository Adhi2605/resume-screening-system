import { motion } from 'framer-motion'
import { Eye, Pencil, Trash2, MapPin, Briefcase } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatDate } from '../../lib/utils'

const STATUS_BADGE = {
  PUBLISHED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  DRAFT: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

export default function JobDescriptionTable({ rows, onView, onEdit, onDelete }) {
  if (rows.length === 0) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-400">
        <Briefcase className="h-8 w-8" />
        <p className="text-sm font-medium">No job descriptions found</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400 dark:border-slate-800">
            <th className="py-3 pr-4 font-medium">Title</th>
            <th className="py-3 pr-4 font-medium">Location</th>
            <th className="py-3 pr-4 font-medium">Status</th>
            <th className="py-3 pr-4 font-medium">Created</th>
            <th className="py-3 pr-4 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((jd, i) => (
            <motion.tr
              key={jd.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, delay: Math.min(i * 0.03, 0.3) }}
              className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
            >
              <td className="py-3 pr-4">
                <p className="font-medium text-slate-800 dark:text-slate-100">{jd.title}</p>
                <p className="text-xs text-slate-400">{jd.company || jd.department || '—'}</p>
              </td>
              <td className="py-3 pr-4">
                <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3 w-3" /> {jd.location || '—'}
                </p>
              </td>
              <td className="py-3 pr-4">
                <Badge className={STATUS_BADGE[jd.status] || STATUS_BADGE.DRAFT}>
                  {jd.status === 'DRAFT' ? 'Draft' : 'Published'}
                </Badge>
              </td>
              <td className="py-3 pr-4 text-xs text-slate-400">{formatDate(jd.createdAt)}</td>
              <td className="py-3 pr-4">
                <div className="flex justify-end gap-1 opacity-80 group-hover:opacity-100">
                  <button onClick={() => onView(jd.id)} aria-label="View job description"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/10">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={() => onEdit(jd.id)} aria-label="Edit job description"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => onDelete(jd)} aria-label="Delete job description"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
