import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'

const bucketColor = (bucket) => {
  const low = parseInt(bucket, 10)
  if (low >= 70) return '#10b981'
  if (low >= 40) return '#f59e0b'
  return '#f43f5e'
}

export default function ScoreDistributionChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={224}>
      <BarChart data={data} margin={{ left: -16, right: 16 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-slate-800" />
        <XAxis dataKey="bucket" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={28}>
          {data.map((entry) => (
            <Cell key={entry.bucket} fill={bucketColor(entry.bucket)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
