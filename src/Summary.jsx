const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function Summary({ expenses, profiles }) {
  const sum = (list) => list.reduce((t, x) => t + Number(x.amount), 0)

  const total = sum(expenses)
  const shared = sum(expenses.filter((x) => x.is_shared))
  const personal = total - shared

  const byCategory = {}
  for (const x of expenses) {
    byCategory[x.category] = (byCategory[x.category] || 0) + Number(x.amount)
  }
  const categoryRows = Object.entries(byCategory).sort((a, b) => b[1] - a[1])

  return (
    <div className="card">
      <div className="muted small">Total</div>
      <div className="balance-amount">{money.format(total)}</div>
      <div className="muted small">
        Shared {money.format(shared)} · Personal {money.format(personal)}
      </div>

      <h4>Paid by</h4>
      {profiles.map((p) => (
        <div key={p.id} className="row-between small">
          <span>{p.name}</span>
          <span>{money.format(sum(expenses.filter((x) => x.paid_by === p.id)))}</span>
        </div>
      ))}

      <h4>By category</h4>
      {categoryRows.length === 0 && <div className="muted small">No data</div>}
      {categoryRows.map(([cat, value]) => (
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