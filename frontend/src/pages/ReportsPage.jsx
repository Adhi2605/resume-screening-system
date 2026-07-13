import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BarChart3, PieChart as PieIcon, TrendingUp, Gauge, AlertTriangle, RefreshCw,
  Briefcase, Bot, Printer, FileStack, Target, CheckCircle2, XCircle, Clock,
} from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Card } from '../components/ui/Card'
import Button from '../components/ui/Button'
import StatCard from '../components/dashboard/StatCard'
import ChartCard from '../components/dashboard/ChartCard'
import StatusPieChart from '../components/dashboard/StatusPieChart'
import SkillsBarChart from '../components/dashboard/SkillsBarChart'
import UploadTrendChart from '../components/dashboard/UploadTrendChart'
import ScoreTrendAreaChart from '../components/reports/ScoreTrendAreaChart'
import ParsingDoughnutChart from '../components/reports/ParsingDoughnutChart'
import ReportFiltersBar from '../components/reports/ReportFiltersBar'
import ReportCard from '../components/reports/ReportCard'
import JdPerformanceTable from '../components/reports/JdPerformanceTable'
import { useAuth } from '../context/AuthContext'
import { dashboardApi } from '../api/dashboardApi'
import { resumeApi } from '../api/resumeApi'
import { jdApi } from '../api/jdApi'
import { analysisApi } from '../api/analysisApi'
import { exportRowsToCsv, exportRowsToPdf } from '../lib/exportUtils'

const JD_SAMPLE_COUNT = 6
const ANALYSES_PER_JD = 50
const RESUME_SAMPLE_SIZE = 100

const DEFAULT_FILTERS = { dateFrom: '', dateTo: '', jobDescriptionId: '', minScore: 0, recommendation: '' }

function withinDateRange(dateStr, from, to) {
  if (!dateStr) return true
  const d = new Date(dateStr)
  if (from && d < new Date(from)) return false
  if (to && d > new Date(`${to}T23:59:59`)) return false
  return true
}

function buildSkillsDistribution(resumes) {
  const counts = {}
  resumes.forEach((r) => {
    if (!r.skills) return
    r.skills.split(',').forEach((raw) => {
      const skill = raw.trim()
      if (skill) counts[skill] = (counts[skill] || 0) + 1
    })
  })
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([skill, count]) => ({ skill, count })).reverse()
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

function buildScoreTrend(analyses) {
  const byDay = {}
  const days = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    days.push(key)
    byDay[key] = []
  }
  analyses.forEach((a) => {
    if (!a.analyzedAt) return
    const key = new Date(a.analyzedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (key in byDay) byDay[key].push(Number(a.matchScore) || 0)
  })
  return days.map((date) => {
    const scores = byDay[date]
    const avgScore = scores.length ? Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 10) / 10 : 0
    return { date, avgScore }
  })
}

function buildRecommendationDistribution(analyses) {
  const shortlisted = analyses.filter((a) => a.recommendation === 'SHORTLIST').length
  const review = analyses.filter((a) => a.recommendation === 'REVIEW').length
  const rejected = analyses.filter((a) => a.recommendation === 'REJECT').length
  return [
    { name: 'Shortlisted', value: shortlisted },
    { name: 'Under Review', value: review },
    { name: 'Rejected', value: rejected },
  ].filter((d) => d.value > 0)
}

function buildParsingBreakdown(resumes) {
  const success = resumes.filter((r) => r.parsingStatus === 'SUCCESS').length
  const partial = resumes.filter((r) => r.parsingStatus === 'PARTIAL').length
  const failed = resumes.filter((r) => r.parsingStatus === 'FAILED').length
  return [
    { name: 'Fully Parsed', value: success },
    { name: 'Partially Parsed', value: partial },
    { name: 'Parsing Failed', value: failed },
  ].filter((d) => d.value > 0)
}

function summarizeJd(title, jdId, analyses) {
  const avgScore = analyses.length
    ? analyses.reduce((s, a) => s + (Number(a.matchScore) || 0), 0) / analyses.length : 0
  return {
    jobDescriptionId: jdId, title: title || 'Untitled role', analyzed: analyses.length,
    avgScore, shortlisted: analyses.filter((a) => a.recommendation === 'SHORTLIST').length,
    rejected: analyses.filter((a) => a.recommendation === 'REJECT').length,
  }
}

export default function ReportsPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [jobDescriptions, setJobDescriptions] = useState([])
  const [overallStats, setOverallStats] = useState(null)
  const [resumesSample, setResumesSample] = useState([])
  const [analysesSample, setAnalysesSample] = useState([])
  const [jdPerformance, setJdPerformance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    jdApi.getAll().then(setJobDescriptions).catch(() => setJobDescriptions([]))
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [stats, resumesPage] = await Promise.all([
        dashboardApi.getStats(),
        resumeApi.search({ page: 0, size: RESUME_SAMPLE_SIZE }),
      ])
      setOverallStats(stats)
      setResumesSample(resumesPage?.content || [])

      const scoreParam = filters.minScore || undefined
      const recParam = filters.recommendation || undefined

      if (filters.jobDescriptionId) {
        const result = await analysisApi.filter({
          jobDescriptionId: filters.jobDescriptionId, minScore: scoreParam, recommendation: recParam,
          page: 0, size: 200,
        })
        const content = result?.content || []
        setAnalysesSample(content)
        const jd = jobDescriptions.find((j) => String(j.id) === String(filters.jobDescriptionId))
        setJdPerformance(content.length ? [summarizeJd(jd?.title || content[0]?.jobTitle, filters.jobDescriptionId, content)] : [])
      } else {
        const sampleJds = jobDescriptions.slice(0, JD_SAMPLE_COUNT)
        const results = await Promise.allSettled(
          sampleJds.map((jd) => analysisApi.filter({
            jobDescriptionId: jd.id, minScore: scoreParam, recommendation: recParam, page: 0, size: ANALYSES_PER_JD,
          }))
        )
        const grouped = []
        const merged = []
        results.forEach((res, idx) => {
          if (res.status !== 'fulfilled') return
          const content = res.value?.content || []
          merged.push(...content)
          if (content.length) grouped.push(summarizeJd(sampleJds[idx].title, sampleJds[idx].id, content))
        })
        setAnalysesSample(merged)
        setJdPerformance(grouped)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reports data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [filters.jobDescriptionId, filters.minScore, filters.recommendation, jobDescriptions])

  useEffect(() => { loadData() }, [loadData])

  const dateFilteredResumes = useMemo(
    () => resumesSample.filter((r) => withinDateRange(r.createdAt, filters.dateFrom, filters.dateTo)),
    [resumesSample, filters.dateFrom, filters.dateTo]
  )
  const dateFilteredAnalyses = useMemo(
    () => analysesSample.filter((a) => withinDateRange(a.analyzedAt, filters.dateFrom, filters.dateTo)),
    [analysesSample, filters.dateFrom, filters.dateTo]
  )

  const skillsData = useMemo(() => buildSkillsDistribution(dateFilteredResumes), [dateFilteredResumes])
  const trendData = useMemo(() => buildUploadTrend(dateFilteredResumes), [dateFilteredResumes])
  const scoreTrendData = useMemo(() => buildScoreTrend(dateFilteredAnalyses), [dateFilteredAnalyses])
  const recommendationData = useMemo(() => buildRecommendationDistribution(dateFilteredAnalyses), [dateFilteredAnalyses])
  const parsingData = useMemo(() => buildParsingBreakdown(dateFilteredResumes), [dateFilteredResumes])

  const avgFilteredScore = dateFilteredAnalyses.length
    ? dateFilteredAnalyses.reduce((s, a) => s + (Number(a.matchScore) || 0), 0) / dateFilteredAnalyses.length
    : 0

  const handlePrint = () => window.print()

  const handleExportResumeCsv = () => exportRowsToCsv(
    [
      { header: 'Candidate', key: 'candidateName' }, { header: 'Email', key: 'email' },
      { header: 'Skills', key: 'skills' }, { header: 'Parsing Status', key: 'parsingStatus' },
      { header: 'Uploaded', key: 'createdAt' },
    ],
    dateFilteredResumes, 'resume-analysis-report.csv'
  )
  const handleExportResumePdf = () => exportRowsToPdf(
    'Resume Analysis Report',
    [
      { header: 'Candidate', key: 'candidateName' }, { header: 'Email', key: 'email' },
      { header: 'Skills', key: 'skills' }, { header: 'Status', key: 'parsingStatus' },
    ],
    dateFilteredResumes, 'resume-analysis-report.pdf'
  )

  const handleExportJdCsv = () => exportRowsToCsv(
    [
      { header: 'Job Title', key: 'title' }, { header: 'Analyzed', key: 'analyzed' },
      { header: 'Avg Score', key: 'avgScore' }, { header: 'Shortlisted', key: 'shortlisted' },
      { header: 'Rejected', key: 'rejected' },
    ],
    jdPerformance, 'job-description-report.csv'
  )
  const handleExportJdPdf = () => exportRowsToPdf(
    'Job Description Performance Report',
    [
      { header: 'Job Title', key: 'title' }, { header: 'Analyzed', key: 'analyzed' },
      { header: 'Avg Score', key: 'avgScore' }, { header: 'Shortlisted', key: 'shortlisted' },
      { header: 'Rejected', key: 'rejected' },
    ],
    jdPerformance, 'job-description-report.pdf'
  )

  const handleExportAiPerformanceCsv = () => exportRowsToCsv(
    [{ header: 'Metric', key: 'metric' }, { header: 'Value', key: 'value' }],
    [
      { metric: 'Resumes Fully Parsed', value: parsingData.find((p) => p.name === 'Fully Parsed')?.value || 0 },
      { metric: 'Resumes Partially Parsed', value: parsingData.find((p) => p.name === 'Partially Parsed')?.value || 0 },
      { metric: 'Resumes Failed Parsing', value: parsingData.find((p) => p.name === 'Parsing Failed')?.value || 0 },
      { metric: 'Average Match Score (filtered)', value: `${avgFilteredScore.toFixed(1)}%` },
      { metric: 'Total Analyses Sampled', value: dateFilteredAnalyses.length },
    ], 'ai-performance-report.csv'
  )

  return (
    <DashboardLayout title="Reports & Analytics">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Aggregate insights across your candidate pipeline. Cross-job metrics are sampled from the {JD_SAMPLE_COUNT} most recent job descriptions for performance — select a specific job description below for a complete view.
        </p>
        <div className="flex shrink-0 gap-2 no-print">
          <Button variant="secondary" size="sm" onClick={handlePrint}>
            <Printer className="h-3.5 w-3.5" /> Print Report
          </Button>
        </div>
      </div>

      <Card className="mb-6 p-5">
        <ReportFiltersBar filters={filters} onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))} jobDescriptions={jobDescriptions} />
      </Card>

      {error ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-16 text-center">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{error}</p>
          <Button variant="secondary" size="sm" onClick={loadData}>
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <StatCard icon={FileStack} label="Total Resumes" value={overallStats?.totalResumes ?? 0} loading={loading}
              tint={{ bg: 'bg-brand-50 dark:bg-brand-500/10', text: 'text-brand-600 dark:text-brand-400' }} delay={0} />
            <StatCard icon={Briefcase} label="Job Descriptions" value={overallStats?.totalJobDescriptions ?? 0} loading={loading}
              tint={{ bg: 'bg-violet-50 dark:bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400' }} delay={0.05} />
            <StatCard icon={Target} label="Avg Score (filtered)" value={avgFilteredScore} suffix="%" decimals={1} loading={loading}
              tint={{ bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400' }} delay={0.1} />
            <StatCard icon={CheckCircle2} label="Shortlisted" value={recommendationData.find((d) => d.name === 'Shortlisted')?.value || 0} loading={loading}
              tint={{ bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400' }} delay={0.15} />
            <StatCard icon={XCircle} label="Rejected" value={recommendationData.find((d) => d.name === 'Rejected')?.value || 0} loading={loading}
              tint={{ bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400' }} delay={0.2} />
            <StatCard icon={Clock} label="Under Review" value={recommendationData.find((d) => d.name === 'Under Review')?.value || 0} loading={loading}
              tint={{ bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400' }} delay={0.25} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard title="Recommendation Distribution" icon={PieIcon} loading={loading}
              empty={!loading && recommendationData.length === 0} delay={0.1}>
              <StatusPieChart data={recommendationData} />
            </ChartCard>

            <ChartCard title="Top Skills Analysis" icon={BarChart3} loading={loading}
              empty={!loading && skillsData.length === 0} delay={0.15}>
              <SkillsBarChart data={skillsData} />
            </ChartCard>

            <ChartCard title="Resume Upload Trend (14 days)" icon={TrendingUp} loading={loading}
              empty={!loading && dateFilteredResumes.length === 0} delay={0.2}>
              <UploadTrendChart data={trendData} />
            </ChartCard>

            <ChartCard title="Match Score Trend (14 days)" icon={Gauge} loading={loading}
              empty={!loading && dateFilteredAnalyses.length === 0}
              emptyLabel="Run analyses to see score trends" delay={0.25}>
              <ScoreTrendAreaChart data={scoreTrendData} />
            </ChartCard>

            <ChartCard title="AI Parsing Reliability" icon={Bot} loading={loading}
              empty={!loading && parsingData.length === 0} delay={0.3} className="lg:col-span-2">
              <ParsingDoughnutChart data={parsingData} />
            </ChartCard>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2">
            <ReportCard
              title="Recruiter Summary Report" delay={0.1}
              description="This system uses a single shared admin account — per-recruiter attribution isn't tracked yet."
              onPrint={handlePrint}
            >
              <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                  {(user?.fullName || 'A').charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.fullName || 'Admin'}</p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{overallStats?.totalResumes ?? 0}</p>
                  <p className="text-xs text-slate-400">Resumes Uploaded</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{overallStats?.totalJobDescriptions ?? 0}</p>
                  <p className="text-xs text-slate-400">Jobs Posted</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{dateFilteredAnalyses.length}</p>
                  <p className="text-xs text-slate-400">Analyses Sampled</p>
                </div>
              </div>
            </ReportCard>

            <ReportCard
              title="Resume Analysis Report" delay={0.15}
              description="Parsing outcomes and skill coverage across uploaded resumes."
              onExportCsv={handleExportResumeCsv} onExportPdf={handleExportResumePdf} onPrint={handlePrint}
            >
              <div className="grid grid-cols-3 gap-3 text-center">
                {parsingData.map((p) => (
                  <div key={p.name}>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{p.value}</p>
                    <p className="text-xs text-slate-400">{p.name}</p>
                  </div>
                ))}
                {parsingData.length === 0 && <p className="col-span-3 py-4 text-xs text-slate-400">No resumes to report on yet</p>}
              </div>
            </ReportCard>

            <ReportCard
              title="Job Description Report" delay={0.2}
              description="Performance per job posting: volume analyzed, average score, and outcomes."
              onExportCsv={handleExportJdCsv} onExportPdf={handleExportJdPdf} onPrint={handlePrint}
            >
              <JdPerformanceTable rows={jdPerformance} loading={loading} />
            </ReportCard>

            <ReportCard
              title="AI Performance Report" delay={0.25}
              description="How reliably the AI parses resumes and scores candidates."
              onExportCsv={handleExportAiPerformanceCsv} onPrint={handlePrint}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Parsing success rate</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {dateFilteredResumes.length
                      ? Math.round(((parsingData.find((p) => p.name === 'Fully Parsed')?.value || 0) / dateFilteredResumes.length) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Average match score</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{avgFilteredScore.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Analyses sampled</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{dateFilteredAnalyses.length}</span>
                </div>
              </div>
            </ReportCard>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
