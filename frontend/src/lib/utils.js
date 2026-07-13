import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Merge Tailwind class names safely (handles conflicting utility classes). */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString) {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export function scoreColor(score) {
  if (score >= 70) return { text: 'text-emerald-600', bg: 'bg-emerald-500', ring: 'stroke-emerald-500' }
  if (score >= 40) return { text: 'text-amber-600', bg: 'bg-amber-500', ring: 'stroke-amber-500' }
  return { text: 'text-rose-600', bg: 'bg-rose-500', ring: 'stroke-rose-500' }
}

export function recommendationBadge(rec) {
  switch (rec) {
    case 'SHORTLIST': return { label: 'Shortlisted', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-600/20' }
    case 'REJECT': return { label: 'Rejected', className: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 ring-1 ring-rose-600/20' }
    default: return { label: 'Under Review', className: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 ring-1 ring-amber-600/20' }
  }
}
