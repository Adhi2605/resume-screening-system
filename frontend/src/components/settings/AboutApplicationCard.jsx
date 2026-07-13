import { Sparkles, Github, ExternalLink } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Badge from '../ui/Badge'

const TECH_STACK = ['React', 'Tailwind CSS', 'Spring Boot', 'MySQL', 'Google Gemini', 'Apache PDFBox', 'JWT']

export default function AboutApplicationCard() {
  return (
    <Card className="p-5">
      <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
        <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" /> About Application
      </CardTitle>

      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ATS AI — Resume Screening System</p>
          <p className="text-xs text-slate-400">Version 1.0.0</p>
        </div>
      </div>

      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        An AI-powered applicant tracking system that parses resumes, matches candidates against job
        descriptions with generative AI, and gives recruiters a fast, data-driven shortlisting workflow.
      </p>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {TECH_STACK.map((t) => (
          <Badge key={t} className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{t}</Badge>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
        <a href="#" className="flex items-center gap-1.5 text-brand-600 hover:underline dark:text-brand-400">
          <Github className="h-3.5 w-3.5" /> Source Repository
        </a>
        <a href="#" className="flex items-center gap-1.5 text-brand-600 hover:underline dark:text-brand-400">
          <ExternalLink className="h-3.5 w-3.5" /> Documentation
        </a>
      </div>
    </Card>
  )
}
