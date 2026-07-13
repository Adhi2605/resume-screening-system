import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UploadCloud, Briefcase, ScanSearch, FileBarChart } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'

const ACTIONS = [
  { label: 'Upload Resume', description: 'Add new candidate PDFs', icon: UploadCloud, to: '/resumes/upload', tint: 'from-brand-500 to-brand-700' },
  { label: 'Create Job Description', description: 'Post a new role', icon: Briefcase, to: '/job-descriptions/new', tint: 'from-violet-500 to-violet-700' },
  { label: 'Analyze Resumes', description: 'Run AI matching', icon: ScanSearch, to: '/analysis', tint: 'from-emerald-500 to-emerald-700' },
  { label: 'View Reports', description: 'Analytics & downloadable reports', icon: FileBarChart, to: '/reports', tint: 'from-amber-500 to-amber-700' },
]

export default function QuickActions() {
  const navigate = useNavigate()

  return (
    <Card className="p-5">
      <CardTitle className="mb-4 text-slate-700 dark:text-slate-300">Quick Actions</CardTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTIONS.map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            onClick={() => navigate(action.to)}
            className="group flex items-center gap-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-3.5 text-left transition hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
          >
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${action.tint} text-white shadow-sm transition group-hover:scale-105`}>
              <action.icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{action.label}</p>
              <p className="truncate text-xs text-slate-400">{action.description}</p>
            </div>
          </motion.button>
        ))}
      </div>
    </Card>
  )
}
