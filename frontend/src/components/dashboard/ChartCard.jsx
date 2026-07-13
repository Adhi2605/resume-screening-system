import { motion } from 'framer-motion'
import { CardTitle } from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import { cn } from '../../lib/utils'

export default function ChartCard({ title, icon: Icon, loading, empty, emptyLabel = 'No data yet', className, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={cn('glass-card p-5', className)}
    >
      <div className="mb-4 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          {Icon && <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />}
          {title}
        </CardTitle>
      </div>

      {loading ? (
        <Skeleton className="h-56 w-full" />
      ) : empty ? (
        <div className="flex h-56 flex-col items-center justify-center gap-1 text-slate-400">
          <p className="text-sm font-medium">{emptyLabel}</p>
          <p className="text-xs">Data will appear here once available</p>
        </div>
      ) : (
        children
      )}
    </motion.div>
  )
}
