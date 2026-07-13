import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import { cn } from '../../lib/utils'

const STORAGE_KEY = 'ats_notification_prefs'
const DEFAULTS = { successToasts: true, errorToasts: true, dashboardAlerts: true }

const OPTIONS = [
  { key: 'successToasts', label: 'Success notifications', description: 'Toasts for uploads, saves, and completed actions' },
  { key: 'errorToasts', label: 'Error notifications', description: 'Toasts when an action or API call fails' },
  { key: 'dashboardAlerts', label: 'Dashboard alerts', description: 'Banner alerts for data-loading issues on the dashboard' },
]

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition',
        checked ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0.5'
        )}
      />
    </button>
  )
}

export default function NotificationPreferencesCard() {
  const [prefs, setPrefs] = useState(loadPrefs)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const toggle = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }))

  return (
    <Card className="p-5">
      <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
        <Bell className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Notification Preferences
      </CardTitle>

      <div className="space-y-4">
        {OPTIONS.map((opt) => (
          <div key={opt.key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{opt.label}</p>
              <p className="text-xs text-slate-400">{opt.description}</p>
            </div>
            <Toggle checked={prefs[opt.key]} onChange={() => toggle(opt.key)} />
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-400">Saved locally to this browser.</p>
    </Card>
  )
}
