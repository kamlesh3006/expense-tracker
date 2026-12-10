import { useState } from 'react'
import { supabase } from './supabaseClient'

const CATEGORIES = [
  'Food', 'Groceries', 'Rent', 'Travel', 'Bills',
  'Shopping', 'Entertainment', 'Health', 'Other',
]
const PRESETS = [50, 70, 30, 100, 0]

const today = () => new Date().toLocaleDateString('en-CA')
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function ExpenseForm({ expense, profiles, userId, onSaved, onClose }) {
  const editing = Boolean(expense)

  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [date, setDate] = useState(expense ? expense.expense_date : today())
  const [category, setCategory] = useState(expense ? expense.category : 'Food')
  const [note, setNote] = useState(expense?.note || '')
  const [paidBy, setPaidBy] = useState(expense ? expense.paid_by : userId)
  const [isShared, setIsShared] = useState(expense ? expense.is_shared : true)
  const [payerShare, setPayerShare] = useState(
    expense ? Number(expense.payer_share) : 50
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const payer = profiles.find((p) => p.id === paidBy)
  const other = profiles.find((p) => p.id !== paidBy)
  const owed = Math.round(Number(amount || 0) * (100 - payerShare)) / 100

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const share = Number(payerShare)
    if (!(share >= 0 && share <= 100)) {
      setError('Share must be between 0 and 100')
      return
    }

    setBusy(true)

    const payload = {
      amount: Number(amount),
      expense_date: date,
      category,
      note: note.trim() || null,
      paid_by: paidBy,
      is_shared: isShared,
      payer_share: isShared ? share : 50,
    }

    const { error } = editing
      ? await supabase
          .from('expenses')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', expense.id)
      : await supabase.from('expenses').insert(payload)

    if (error) setError(error.message)
    else onSaved()
    setBusy(false)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="sheet stack" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="row-between">
          <h3 style={{ margin: 0 }}>{editing ? 'Edit expense' : 'Add expense'}</h3>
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
          autoFocus={!editing}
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
          Shared expense
        </label>

        {isShared && (
          <div className="stack">
            <div className="small muted">
              {payer?.name || 'Payer'}'s share of this expense
            </div>
            <div className="chips">
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`chip ${Number(payerShare) === p ? 'active' : ''}`}
                  onClick={() => setPayerShare(p)}
                >
                  {p}%
                </button>
              ))}
            </div>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="0.01"
              value={payerShare}
              onChange={(e) => setPayerShare(e.target.value)}
            />
            <div className="small muted">
              {other
                ? `${other.name} owes ${payer?.name || 'the payer'} ${money.format(owed)}`
                : ''}
            </div>
          </div>
        )}

        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Saving...' : editing ? 'Save changes' : 'Add expense'}
        </button>

        {error && <p className="error">{error}</p>}
      </form>
    </div>
  )
}