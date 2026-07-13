import { useEffect, useState, useCallback } from 'react'
import {
  FileText, CheckCircle2, XCircle, Clock, Briefcase, Target,
  PieChart as PieIcon, BarChart3, TrendingUp, Gauge, AlertTriangle, RefreshCw,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import StatCard from '../components/dashboard/StatCard'
import ChartCard from '../components/dashboard/ChartCard'
import QuickActions from '../components/dashboard/QuickActions'
import RecentActivity from '../components/dashboard/RecentActivity'
import StatusPieChart from '../components/dashboard/StatusPieChart'
import SkillsBarChart from '../components/dashboard/SkillsBarChart'
import UploadTrendChart from '../components/dashboard/UploadTrendChart'
import ScoreDistributionChart from '../components/dashboard/ScoreDistributionChart'
import Button from '../components/ui/Button'
import { dashboardApi } from '../api/dashboardApi'
import { resumeApi } from '../api/resumeApi'
import { jdApi } from '../api/jdApi'
import { analysisApi } from '../api/analysisApi'
import { onDashboardRefresh } from '../lib/events'

const SCORE_BUCKETS = ['0-20', '21-40', '41-60', '61-80', '81-100']

function bucketForScore(score) {
  if (score <= 20) return '0-20'
  if (score <= 40) return '21-40'
  if (score <= 60) return '41-60'
  if (score <= 80) return '61-80'
  return '81-100'
}

function buildSkillsDistribution(resumes) {
  const counts = {}
  resumes.forEach((r) => {
    if (!r.skills) return
    r.skills.split(',').forEach((raw) => {
      const skill = raw.trim()
      if (!skill) return
      counts[skill] = (counts[skill] || 0) + 1
    })
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([skill, count]) => ({ skill, count }))
    .reverse()
}

function buildUploadTrend(resumes) {
  const counts = {}
  const days = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    days.push(key)
    counts[key] = 0
  }
  resumes.forEach((r) => {
    if (!r.createdAt) return
    const key = new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (key in counts) counts[key] += 1
  })
  return days.map((date) => ({ date, count: counts[date] }))
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [resumes, setResumes] = useState([])
  const [jobDescriptions, setJobDescriptions] = useState([])
  const [recentAnalyses, setRecentAnalyses] = useState([])
  const [scoreDistribution, setScoreDistribution] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [statsData, resumesPage, jdList] = await Promise.all([
        dashboardApi.getStats(),
        resumeApi.search({ page: 0, size: 50 }),
        jdApi.getAll(),
      ])

      setStats(statsData)
      setResumes(resumesPage?.content || [])
      setJobDescriptions(jdList || [])

      // Best-effort aggregation: analyses aren't queryable across all JDs in
      // one call, so we sample the first few job descriptions and merge.
      const sampleJds = (jdList || []).slice(0, 5)
      const analysisPages = await Promise.allSettled(
        sampleJds.map((jd) => analysisApi.filter({ jobDescriptionId: jd.id, page: 0, size: 20 }))
      )

      const allAnalyses = analysisPages
        .filter((r) => r.status === 'fulfilled')
        .flatMap((r) => r.value?.content || [])

      const sortedByRecency = [...allAnalyses].sort(
        (a, b) => new Date(b.analyzedAt) - new Date(a.analyzedAt)
      )
      setRecentAnalyses(sortedByRecency.slice(0, 5))

      const buckets = SCORE_BUCKETS.map((b) => ({ bucket: b, count: 0 }))
      allAnalyses.forEach((a) => {
        const bucket = bucketForScore(Number(a.matchScore) || 0)
        const found = buckets.find((b) => b.bucket === bucket)
        if (found) found.count += 1
      })
      setScoreDistribution(buckets)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  // Let other pages (e.g. Resume Upload) trigger a refetch after they mutate data.
  useEffect(() => {
    const unsubscribe = onDashboardRefresh(loadDashboard)
    return unsubscribe
  }, [loadDashboard])

  const statusPieData = stats
    ? [
        { name: 'Shortlisted', value: stats.shortlistedCount },
        { name: 'Under Review', value: stats.underReviewCount },
        { name: 'Rejected', value: stats.rejectedCount },
      ].filter((d) => d.value > 0)
    : []

  const skillsData = buildSkillsDistribution(resumes)
  const trendData = buildUploadTrend(resumes)
  const hasAnalyses = scoreDistribution.some((b) => b.count > 0)

  return (
    <DashboardLayout title="Dashboard">
      {error && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-400">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
          <Button variant="secondary" size="sm" onClick={loadDashboard}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      )}

      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={FileText} label="Total Resumes" value={stats?.totalResumes ?? 0}
          tint={{ bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400' }}
          loading={loading} delay={0.0} />
        <StatCard icon={CheckCircle2} label="Shortlisted" value={stats?.shortlistedCount ?? 0}
          tint={{ bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400' }}
          loading={loading} delay={0.05} />
        <StatCard icon={XCircle} label="Rejected" value={stats?.rejectedCount ?? 0}
          tint={{ bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400' }}
          loading={loading} delay={0.1} />
        <StatCard icon={Clock} label="Under Review" value={stats?.underReviewCount ?? 0}
          tint={{ bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' }}
          loading={loading} delay={0.15} />
        <StatCard icon={Briefcase} label="Job Descriptions" value={stats?.totalJobDescriptions ?? 0}
          tint={{ bg: 'bg-violet-50 dark:bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400' }}
          loading={loading} delay={0.2} />
        <StatCard icon={Target} label="Avg Match Score" value={stats?.averageScore ?? 0} decimals={1} suffix="%"
          tint={{ bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400' }}
          loading={loading} delay={0.25} />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Resume Status Breakdown" icon={PieIcon} loading={loading}
          empty={!loading && statusPieData.length === 0} delay={0.1}>
          <StatusPieChart data={statusPieData} />
        </ChartCard>

        <ChartCard title="Top Skills Distribution" icon={BarChart3} loading={loading}
          empty={!loading && skillsData.length === 0} delay={0.15}>
          <SkillsBarChart data={skillsData} />
        </ChartCard>

        <ChartCard title="Resume Upload Trend (14 days)" icon={TrendingUp} loading={loading}
          empty={!loading && resumes.length === 0} delay={0.2}>
          <UploadTrendChart data={trendData} />
        </ChartCard>

        <ChartCard title="Match Score Distribution" icon={Gauge} loading={loading}
          empty={!loading && !hasAnalyses}
          emptyLabel="Run AI analysis to see score distribution" delay={0.25}>
          <ScoreDistributionChart data={scoreDistribution} />
        </ChartCard>
      </div>

      {/* Recent activity + quick actions */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity
            loading={loading}
            resumes={resumes.slice(0, 5)}
            analyses={recentAnalyses}
            jobDescriptions={jobDescriptions.slice(0, 5)}
          />
        </div>
        <QuickActions />
      </div>
    </DashboardLayout>
  )
}
