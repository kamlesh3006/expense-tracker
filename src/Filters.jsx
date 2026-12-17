const monthLabel = (m) => {
  const [y, mo] = m.split('-').map(Number)
  return new Date(y, mo - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })
}

export default function Filters({ filters, setFilters, months, categories, profiles }) {
  const update = (key) => (e) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search notes or category"
        value={filters.q}
        onChange={update('q')}
        style={{ gridColumn: '1 / -1' }}
      />

      <select value={filters.scope} onChange={update('scope')}>
        <option value="all">Everyone's expenses</option>
        <option value="involved">Involving me (my split + personal)</option>
        <option value="paid">Paid by me only</option>
      </select>

      <select value={filters.month} onChange={update('month')}>
        <option value="all">All months</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </select>

      <select value={filters.category} onChange={update('category')}>
        <option value="all">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select value={filters.person} onChange={update('person')}>
        <option value="all">Paid by anyone</option>
        {profiles.map((p) => (
          <option key={p.id} value={p.id}>
            Paid by {p.name}
          </option>
        ))}
      </select>

      <select value={filters.type} onChange={update('type')}>
        <option value="all">Shared + personal</option>
        <option value="shared">Shared only</option>
        <option value="personal">Personal only</option>
      </select>
    </div>
  )
}