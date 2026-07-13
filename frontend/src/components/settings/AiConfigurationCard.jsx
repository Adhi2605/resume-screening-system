import { useEffect, useState } from 'react'
import { Bot, CheckCircle2, XCircle, RefreshCw } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import Badge from '../ui/Badge'
import { settingsApi } from '../../api/settingsApi'

export default function AiConfigurationCard() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    settingsApi.getAiStatus()
      .then(setStatus)
      .catch((err) => setError(err.response?.data?.message || 'Failed to check AI configuration'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Bot className="h-4 w-4 text-brand-600 dark:text-brand-400" /> AI Configuration
        </CardTitle>
        <button onClick={load} aria-label="Refresh AI status" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <Skeleton className="h-20 w-full" />
      ) : error ? (
        <p className="text-sm text-rose-500">{error}</p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Provider</p>
              <p className="text-xs text-slate-400 capitalize">{status?.provider || 'gemini'} · {status?.model}</p>
            </div>
            {status?.configured ? (
              <Badge className="flex items-center gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Connected
              </Badge>
            ) : (
              <Badge className="flex items-center gap-1 bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
                <XCircle className="h-3.5 w-3.5" /> Not Configured
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-400">
            {status?.configured
              ? 'The AI provider API key is set on the server. Keys are never exposed to the browser.'
              : "No API key detected. Set GEMINI_API_KEY (or the configured provider's key) as a server environment variable to enable AI parsing and matching."}
          </p>
        </div>
      )}
    </Card>
  )
}
