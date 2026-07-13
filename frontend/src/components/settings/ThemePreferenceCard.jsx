import { motion } from 'framer-motion'
import { Sun, Moon, Palette } from 'lucide-react'
import { Card, CardTitle } from '../ui/Card'
import { useTheme } from '../../context/ThemeContext'
import { cn } from '../../lib/utils'

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun, description: 'Bright interface for daytime use' },
  { value: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes in low light' },
]

export default function ThemePreferenceCard() {
  const { theme, toggleTheme } = useTheme()

  return (
    <Card className="p-5">
      <CardTitle className="mb-4 flex items-center gap-2 text-slate-700 dark:text-slate-300">
        <Palette className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Theme Preferences
      </CardTitle>

      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((opt) => {
          const active = theme === opt.value
          return (
            <button
              key={opt.value}
              onClick={() => { if (!active) toggleTheme() }}
              className={cn(
                'relative flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition',
                active
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              )}
            >
              {active && (
                <motion.span
                  layoutId="theme-active-dot"
                  className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand-500"
                />
              )}
              <opt.icon className={cn('h-5 w-5', active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400')} />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{opt.label}</span>
              <span className="text-xs text-slate-400">{opt.description}</span>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
