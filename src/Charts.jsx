import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis,
} from 'recharts'

const COLORS = [
  '#2e8b57', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
  '#14b8a6', '#ec4899', '#84cc16', '#64748b',
]

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const tick = { fill: '#8a949e', fontSize: 12 }

export default function Charts({ expenses, trendExpenses }) {
  // Category donut: uses the fully filtered list
  const byCategory = {}
  for (const x of expenses) {
    byCategory[x.category] = (byCategory[x.category] || 0) + Number(x.amount)
  }
  const pieData = Object.entries(byCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Trend: last 6 months, ignoring the month filter
  const now = new Date()
  const trend = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = d.toLocaleDateString('en-CA').slice(0, 7)
    const total = trendExpenses
      .filter((x) => x.expense_date.startsWith(key))
      .reduce((t, x) => t + Number(x.amount), 0)
    trend.push({
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
      total,
    })
  }

  return (
    <>
      <div className="card">
        <h3>Spending by category</h3>
        {pieData.length === 0 ? (
          <p className="muted small">No data for these filters.</p>
        ) : (
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="85%"
                  paddingAngle={2}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => money.format(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="chips" style={{ marginTop: 8 }}>
          {pieData.map((d, i) => (
            <span key={d.name} className="small">
              <span style={{ color: COLORS[i % COLORS.length] }}>●</span> {d.name}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Last 6 months</h3>
        <div className="muted small">Respects the category, payer and type filters</div>
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend}>
              <XAxis dataKey="month" tick={tick} axisLine={false} tickLine={false} />
              <YAxis tick={tick} axisLine={false} tickLine={false} width={48} />
              <Tooltip formatter={(v) => money.format(v)} cursor={{ fill: '#8883' }} />
              <Bar dataKey="total" fill="#2e8b57" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}