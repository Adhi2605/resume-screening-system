import { motion } from 'framer-motion'
import { Card } from '../ui/Card'
import Skeleton from '../ui/Skeleton'
import AnimatedCounter from './AnimatedCounter'
import { cn } from '../../lib/utils'

export default function StatCard({ icon: Icon, label, value, suffix = '', decimals = 0, tint, loading, delay = 0 }) {
  if (loading) {
    return (
      <Card className="p-5">
        <Skeleton className="mb-3 h-9 w-9 rounded-xl" />
        <Skeleton className="mb-2 h-7 w-16" />
        <Skeleton className="h-3.5 w-24" />
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card className="p-5 hover:shadow-lg transition-shadow">
        <div className={cn('mb-3 flex h-10 w-10 items-center justify-center rounded-xl', tint.bg)}>
          <Icon className={cn('h-5 w-5', tint.text)} />
        </div>
        <p className="text-2xl font-bold tracking-tight sm:text-[1.65rem]">
          <AnimatedCounter value={value} decimals={decimals} suffix={suffix} />
        </p>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      </Card>
    </motion.div>
  )
}
