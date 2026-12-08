const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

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
    <div
      style={{
        border: '1px solid #8884',
        borderRadius: 12,
        padding: 16,
        margin: '16px 0',
      }}
    >
      <div style={{ fontSize: 13, opacity: 0.7 }}>Summary</div>
      <div style={{ fontSize: 22, fontWeight: 700 }}>{money.format(total)}</div>
      <div style={{ fontSize: 13, opacity: 0.8 }}>
        Shared {money.format(shared)} · Personal {money.format(personal)}
      </div>

      <h4 style={{ marginBottom: 4 }}>Paid by</h4>
      {profiles.map((p) => (
        <div key={p.id} style={{ fontSize: 14 }}>
          {p.name}: {money.format(sum(expenses.filter((x) => x.paid_by === p.id)))}
        </div>
      ))}

      <h4 style={{ marginBottom: 4 }}>By category</h4>
      {categoryRows.length === 0 && <div style={{ fontSize: 14 }}>No data</div>}
      {categoryRows.map(([cat, value]) => (
        <div key={cat} style={{ margin: '6px 0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 14,
            }}
          >
            <span>{cat}</span>
            <span>{money.format(value)}</span>
          </div>
          <div style={{ background: '#8883', borderRadius: 4, height: 6 }}>
            <div
              style={{
                width: `${(value / total) * 100}%`,
                background: 'seagreen',
                height: 6,
                borderRadius: 4,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}