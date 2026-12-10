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

    </div>
  )
}