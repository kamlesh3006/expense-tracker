import { myShare } from './balance'
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

const shortDate = (d) =>
  new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
export default function ExpenseList({ expenses, profiles, userId, onDelete, onEdit }) {
  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || 'Unknown'

  if (expenses.length === 0) {
    return <p className="muted">No expenses match these filters.</p>
  }

  return (
    <ul className="list">
      {expenses.map((x) => (
        <li key={x.id} className="item">
          <div>
            <div className="item-title">
              {x.category}
              {x.note && <span className="muted"> · {x.note}</span>}
            </div>
            <div className="muted small">
              {shortDate(x.expense_date)} · {nameOf(x.paid_by)} paid{' '}
              {x.is_shared && (
                <div className="muted small">
                  Your share {money.format(myShare(x, userId))}
                </div>
              )}
              <span className={`pill ${x.is_shared ? 'pill-shared' : ''}`}>
                {x.is_shared ? 'Shared' : 'Personal'}
              </span>
              {x.is_shared && Number(x.payer_share) !== 50 && (
                <span> · {Number(x.payer_share)}/{100 - Number(x.payer_share)}</span>
              )}
            </div>
          </div>
          <div className="item-amount">
            {money.format(x.amount)}
            {x.created_by === userId && (
              <div className="item-actions">
                <button className="btn btn-small" onClick={() => onEdit(x)}>Edit</button>
                <button className="btn btn-small btn-danger" onClick={() => onDelete(x.id)}>Delete</button>
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}