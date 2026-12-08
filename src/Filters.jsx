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
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>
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