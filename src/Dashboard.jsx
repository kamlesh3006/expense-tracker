import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import ExpenseForm from './ExpenseForm'
import ExpenseList from './ExpenseList'
import BalanceCard from './BalanceCard'

export default function Dashboard({ session }) {
  const [profiles, setProfiles] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [settlements, setSettlements] = useState([])
  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    const [p, e, s] = await Promise.all([
        supabase.from('profiles').select('id, name'),
        supabase
        .from('expenses')
        .select('*')
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false }),
        supabase.from('settlements').select('*'),
    ])

    const err = p.error || e.error || s.error
    if (err) {
        setError(err.message)
    } else {
        setProfiles(p.data)
        setExpenses(e.data)
        setSettlements(s.data)
        setError('')
    }
    setLoading(false)
    }, [])


  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleDelete(id) {
    if (!window.confirm('Delete this expense?')) return
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) setError(error.message)
    else loadData()
  }

  const me = profiles.find((p) => p.id === session.user.id)

  if (loading) return <p>Loading...</p>

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 16 }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h2>Hi, {me?.name || session.user.email} 👋</h2>
        <button onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}


        <BalanceCard
        expenses={expenses}
        settlements={settlements}
        profiles={profiles}
        userId={session.user.id}
        />
      <ExpenseForm
        profiles={profiles}
        userId={session.user.id}
        onAdded={loadData}
      />

      <ExpenseList
        expenses={expenses}
        profiles={profiles}
        userId={session.user.id}
        onDelete={handleDelete}
      />
    </div>
  )
}