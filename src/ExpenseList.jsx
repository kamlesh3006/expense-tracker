const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export default function ExpenseList({ expenses, profiles, userId, onDelete }) {
  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || 'Unknown'

  if (expenses.length === 0) return <p>No expenses yet. Add your first one!</p>

  return (
    <div>
      <h3>Expenses</h3>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8 }}>
        {expenses.map((x) => (
          <li
            key={x.id}
            style={{
              border: '1px solid #8884',
              borderRadius: 8,
              padding: 10,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <div>
              <strong>{x.category}</strong>
              {x.note && <span> · {x.note}</span>}
              <div style={{ fontSize: 13, opacity: 0.7 }}>
                {x.expense_date} · paid by {nameOf(x.paid_by)} ·{' '}
                {x.is_shared ? 'Shared' : 'Personal'}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <strong>{money.format(x.amount)}</strong>
              {x.created_by === userId && (
                <div>
                  <button onClick={() => onDelete(x.id)}>Delete</button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}