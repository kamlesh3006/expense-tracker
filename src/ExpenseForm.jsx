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

export default function ExpenseForm({ profiles, userId, onAdded }) {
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

    if (error) {
      setError(error.message)
    } else {
      setAmount('')
      setNote('')
      onAdded()
    }
    setBusy(false)
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'grid', gap: 10, margin: '16px 0' }}
    >
      <h3>Add expense</h3>

      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        min="0.01"
        placeholder="Amount (₹)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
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

      <label>
        Paid by{' '}
        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        <input
          type="checkbox"
          checked={isShared}
          onChange={(e) => setIsShared(e.target.checked)}
        />{' '}
        Shared expense (split equally)
      </label>

      <button type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Add expense'}
      </button>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}
    </form>
  )
}