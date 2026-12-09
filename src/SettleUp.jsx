import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function SettleUp({ net, other, userId, onSettled }) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const owedToMe = net > 0
  const maxAmount = Math.abs(net)

  function openForm() {
    setAmount(String(maxAmount))
    setError('')
    setOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const value = Number(amount)

    if (!(value > 0) || value > maxAmount) {
      setError(`Enter an amount between 0.01 and ${maxAmount}`)
      return
    }

    setBusy(true)
    setError('')

    const { error } = await supabase.from('settlements').insert({
      from_user: owedToMe ? other.id : userId,
      to_user: owedToMe ? userId : other.id,
      amount: value,
    })

    if (error) {
      setError(error.message)
    } else {
      setOpen(false)
      onSettled()
    }
    setBusy(false)
  }

  if (!open) {
  return (
    <button className="btn btn-primary" onClick={openForm} style={{ marginTop: 10 }}>
      Settle up
    </button>
  )
}

return (
  <form onSubmit={handleSubmit} className="stack" style={{ marginTop: 10 }}>
    <div className="muted small">
      {owedToMe
        ? `Record that ${other.name} paid you`
        : `Record that you paid ${other.name}`}
    </div>
    <input
      type="number"
      inputMode="decimal"
      step="0.01"
      min="0.01"
      max={maxAmount}
      value={amount}
      onChange={(e) => setAmount(e.target.value)}
      required
    />
    <div className="row-between">
      <button className="btn btn-primary" type="submit" disabled={busy} style={{ flex: 1 }}>
        {busy ? 'Saving...' : 'Confirm'}
      </button>
      <button className="btn" type="button" onClick={() => setOpen(false)} style={{ flex: 1 }}>
        Cancel
      </button>
    </div>
    {error && <p className="error">{error}</p>}
  </form>
)
}