import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabaseClient'
import ExpenseForm from './ExpenseForm'
import ExpenseList from './ExpenseList'
import BalanceCard from './BalanceCard'
import Filters from './Filters'
import Summary from './Summary'
import Charts from './Charts'
import MySpending from './MySpending'

export default function Dashboard({ session }) {
  const [profiles, setProfiles] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [settlements, setSettlements] = useState([])
  const [tab, setTab] = useState('expenses')
  const [formTarget, setFormTarget] = useState(null) // null | 'new' | an expense
  const [error, setError] = useState('')

  // Filter state - defaults to the current month
  const [filters, setFilters] = useState({
    month: new Date().toLocaleDateString('en-CA').slice(0, 7),
    category: 'all',
    person: 'all',
    type: 'all',
    scope: 'all', // 'all' | 'involved' | 'paid'
    q: '',
  })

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

  const myId = session.user.id
  const me = profiles.find((p) => p.id === myId)
  const currentMonth = new Date().toLocaleDateString('en-CA').slice(0, 7)

  const months = useMemo(() => {
    const set = new Set(expenses.map((x) => x.expense_date.slice(0, 7)))
    set.add(currentMonth)
    return [...set].sort().reverse()
  }, [expenses, currentMonth])

  const categories = useMemo(
    () => [...new Set(expenses.map((x) => x.category))].sort(),
    [expenses]
  )

  // One shared rule for "whose expenses", used by the list AND the chart.
  //  all      : everything
  //  involved : every shared expense (you are always in the split)
  //             plus personal expenses you paid
  //  paid     : only expenses you paid, shared or personal
  const matchesScope = (x) =>
    filters.scope === 'all' ||
    (filters.scope === 'involved' && (x.is_shared || x.paid_by === myId)) ||
    (filters.scope === 'paid' && x.paid_by === myId)

  const matchesType = (x) =>
    filters.type === 'all' ||
    (filters.type === 'shared' ? x.is_shared : !x.is_shared)

  const query = filters.q.trim().toLowerCase()

  const filteredExpenses = expenses.filter(
    (x) =>
      (filters.month === 'all' || x.expense_date.startsWith(filters.month)) &&
      (filters.category === 'all' || x.category === filters.category) &&
      (filters.person === 'all' || x.paid_by === filters.person) &&
      matchesType(x) &&
      matchesScope(x) &&
      (query === '' ||
        `${x.note || ''} ${x.category}`.toLowerCase().includes(query))
  )

  // Trend chart: same filters, but ignores the month on purpose
  const trendExpenses = expenses.filter(
    (x) =>
      (filters.category === 'all' || x.category === filters.category) &&
      (filters.person === 'all' || x.paid_by === filters.person) &&
      matchesType(x) &&
      matchesScope(x)
  )
  const myExpenses = expenses.filter(
    (x) =>
      (filters.month === 'all' || x.expense_date.startsWith(filters.month)) &&
      (filters.category === 'all' || x.category === filters.category)
  )

  if (loading) return <p className="app muted">Loading...</p>

  const nameOf = (id) => profiles.find((p) => p.id === id)?.name || 'Unknown'

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="muted small">Welcome back</div>
          <h1>{me?.name || session.user.email}</h1>
        </div>
        <button className="btn btn-ghost" onClick={() => supabase.auth.signOut()}>
          Log out
        </button>
      </header>

      {error && <p className="error">{error}</p>}

      {/* The balance always uses ALL expenses, never the filtered list */}
      <BalanceCard
        expenses={expenses}
        settlements={settlements}
        profiles={profiles}
        userId={myId}
        onSettled={loadData}
      />

      <div className="tabs">
        <button
          className={tab === 'expenses' ? 'active' : ''}
          onClick={() => setTab('expenses')}
        >
          Expenses
        </button>
        <button
          className={tab === 'insights' ? 'active' : ''}
          onClick={() => setTab('insights')}
        >
          Insights
        </button>
      </div>

      <Filters
        filters={filters}
        setFilters={setFilters}
        months={months}
        categories={categories}
        profiles={profiles}
      />

      {tab === 'expenses' ? (
        <>
          <ExpenseList
            expenses={filteredExpenses}
            profiles={profiles}
            userId={myId}
            onDelete={handleDelete}
            onEdit={setFormTarget}
          />

          {settlements.length > 0 && (
            <div>
              <h3>Settlements</h3>
              <ul className="list">
                {[...settlements]
                  .sort((a, b) => b.created_at.localeCompare(a.created_at))
                  .map((s) => (
                    <li key={s.id} className="item small">
                      <span>
                        {nameOf(s.from_user)} paid {nameOf(s.to_user)}
                      </span>
                      <span className="muted">
                        ₹{Number(s.amount).toFixed(2)} · {s.settled_on}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <>
          <MySpending expenses={myExpenses} userId={session.user.id} />
          <Summary expenses={filteredExpenses} profiles={profiles} />
          <Charts expenses={filteredExpenses} trendExpenses={trendExpenses} />
        </>
      )}

      <button
        className="fab"
        onClick={() => setFormTarget('new')}
        aria-label="Add expense"
      >
        +
      </button>

      {formTarget && (
        <ExpenseForm
          expense={formTarget === 'new' ? null : formTarget}
          profiles={profiles}
          userId={myId}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null)
            loadData()
          }}
        />
      )}
    </div>
  )
}