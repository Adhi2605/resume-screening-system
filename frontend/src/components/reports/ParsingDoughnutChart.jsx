import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = {
  'Fully Parsed': '#10b981',
  'Partially Parsed': '#f59e0b',
  'Parsing Failed': '#f43f5e',
}

export default function ParsingDoughnutChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={224}>
      <PieChart>
        <Pie
          data={data} dataKey="value" nameKey="name"
          innerRadius={60} outerRadius={82} paddingAngle={3} strokeWidth={0}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={COLORS[entry.name] || '#94a3b8'} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
        <Legend verticalAlign="bottom" height={28} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
