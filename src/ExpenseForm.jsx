import { useState } from 'react'
import { supabase } from './supabaseClient'

const CATEGORIES = [
  'Food',
  'Groceries',
  'Rent',
  'Travel',
  'Bills',
  'Shopping',
  'Entertainment',
  'Health',
  'Other',
]

// Local date as YYYY-MM-DD (toISOString would give the UTC date)
const today = () => new Date().toLocaleDateString('en-CA')

export default function ExpenseForm({ profiles, userId, onSaved, onClose }) {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [category, setCategory] = useState('Food')
  const [note, setNote] = useState('')
  const [paidBy, setPaidBy] = useState(userId)
  const [isShared, setIsShared] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)

    const { error } = await supabase.from('expenses').insert({
      amount: Number(amount),
      expense_date: date,
      category,
      note: note.trim() || null,
      paid_by: paidBy,
      is_shared: isShared,
    })

    if (error) setError(error.message)
    else onSaved()
    setBusy(false)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="sheet stack" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="row-between">
          <h3 style={{ margin: 0 }}>Add expense</h3>
          <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>
            Close
          </button>
        </div>

        <input
          className="amount-input"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="₹ 0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
          required
        />

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <input
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />

        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              Paid by {p.name}
            </option>
          ))}
        </select>

        <label className="check">
          <input
            type="checkbox"
            checked={isShared}
            onChange={(e) => setIsShared(e.target.checked)}
          />
          Shared expense (split equally)
        </label>

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Saving...' : 'Add expense'}
        </button>

        {error && <p className="error">{error}</p>}
      </form>
    </div>
  )
}