import { useEffect, useState } from 'react'
import { Server, Wifi, WifiOff, Monitor, Globe } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import Badge from '../ui/Badge'
import axiosClient from '../../api/axiosClient'

export default function SystemInfoCard() {
  const [apiOnline, setApiOnline] = useState(null) // null = checking

  useEffect(() => {
    const healthUrl = `${axiosClient.defaults.baseURL.replace(/\/api\/?$/, '')}/actuator/health`
    fetch(healthUrl)
      .then((r) => setApiOnline(r.ok))
      .catch(() => setApiOnline(false))
  }, [])

  const info = [
    { label: 'API Base URL', value: axiosClient.defaults.baseURL, icon: Server },
    { label: 'Browser', value: navigator.userAgent.split(') ')[0].split(' (')[1] || navigator.platform, icon: Monitor },
    { label: 'Screen Resolution', value: `${window.screen.width} × ${window.screen.height}`, icon: Monitor },
    { label: 'Locale', value: navigator.language, icon: Globe },
  ]

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Server className="h-4 w-4 text-brand-600 dark:text-brand-400" /> System Information
        </CardTitle>
        {apiOnline === null ? (
          <Badge className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">Checking…</Badge>
        ) : apiOnline ? (
          <Badge className="flex items-center gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            <Wifi className="h-3.5 w-3.5" /> API Online
          </Badge>
        ) : (
          <Badge className="flex items-center gap-1 bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
            <WifiOff className="h-3.5 w-3.5" /> API Offline
          </Badge>
        )}
      </div>

      <dl className="space-y-3">
        {info.map((item) => (
          <div key={item.label} className="flex items-start justify-between gap-4 text-sm">
            <dt className="flex items-center gap-1.5 text-slate-400">
              <item.icon className="h-3.5 w-3.5" /> {item.label}
            </dt>
            <dd className="max-w-[60%] truncate text-right font-medium text-slate-700 dark:text-slate-200" title={item.value}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
