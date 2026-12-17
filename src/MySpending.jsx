import { myShare } from './balance'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function MySpending({ expenses, userId }) {
  let personal = 0
  let shared = 0
  const byCategory = {}

  for (const x of expenses) {
    const mine = myShare(x, userId)
    if (mine === 0) continue
    if (x.is_shared) shared += mine
    else personal += mine
    byCategory[x.category] = (byCategory[x.category] || 0) + mine
  }

  const total = personal + shared
  const rows = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div className="card">
      <div className="muted small">My spending</div>
      <div className="balance-amount">{money.format(total)}</div>
      <div className="muted small">
        My share of shared {money.format(shared)} · My personal {money.format(personal)}
      </div>

      <h4>By category</h4>
      {rows.length === 0 && <div className="muted small">No data</div>}
      {rows.map(([cat, value]) => (
        <div key={cat} style={{ margin: '8px 0' }}>
          <div className="row-between small">
            <span>{cat}</span>
            <span>{money.format(value)}</span>
          </div>
          <div className="bar">
            <div className="bar-fill" style={{ width: `${(value / total) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}