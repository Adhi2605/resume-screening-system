import { motion } from 'framer-motion'
import { FileText, ScanSearch, Briefcase } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import Badge from '../ui/Badge'
import { formatDate, recommendationBadge } from '../../lib/utils'

function Row({ icon: Icon, title, subtitle, right, delay }) {
  return (
    <motion.li
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay }}
      className="flex items-center gap-3 py-2.5"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{title}</p>
        <p className="truncate text-xs text-slate-400">{subtitle}</p>
      </div>
      {right}
    </motion.li>
  )
}

function Section({ title, icon, loading, items, renderItem, emptyLabel }) {
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </p>
      {loading ? (
        <div className="space-y-2 py-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-4 text-center text-xs text-slate-400">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item, i) => renderItem(item, i))}
        </ul>
      )}
    </div>
  )
}

export default function RecentActivity({ resumes, analyses, jobDescriptions, loading }) {
  return (
    <Card className="p-5">
      <CardTitle className="mb-4 text-slate-700 dark:text-slate-300">Recent Activity</CardTitle>

      <div className="space-y-6">
        <Section
          title="Latest Uploaded Resumes"
          loading={loading}
          items={resumes}
          emptyLabel="No resumes uploaded yet"
          renderItem={(r, i) => (
            <Row
              key={r.id}
              icon={FileText}
              title={r.candidateName || r.originalFileName}
              subtitle={formatDate(r.createdAt)}
              delay={i * 0.04}
              right={
                <Badge className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {r.parsingStatus}
                </Badge>
              }
            />
          )}
        />

        <Section
          title="Recent AI Analyses"
          loading={loading}
          items={analyses}
          emptyLabel="No analyses run yet"
          renderItem={(a, i) => {
            const badge = recommendationBadge(a.recommendation)
            return (
              <Row
                key={a.id}
                icon={ScanSearch}
                title={`${a.candidateName || 'Candidate'} → ${a.jobTitle}`}
                subtitle={formatDate(a.analyzedAt)}
                delay={i * 0.04}
                right={<Badge className={badge.className}>{badge.label}</Badge>}
              />
            )
          }}
        />

        <Section
          title="Recent Job Descriptions"
          loading={loading}
          items={jobDescriptions}
          emptyLabel="No job descriptions created yet"
          renderItem={(jd, i) => (
            <Row
              key={jd.id}
              icon={Briefcase}
              title={jd.title}
              subtitle={jd.department ? `${jd.department} · ${formatDate(jd.createdAt)}` : formatDate(jd.createdAt)}
              delay={i * 0.04}
            />
          )}
        />
      </div>
    </Card>
  )
}
