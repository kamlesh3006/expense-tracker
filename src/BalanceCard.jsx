import { calculateBalance } from './balance'
import SettleUp from './SettleUp'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export default function BalanceCard({ expenses, settlements, profiles, userId, onSettled }) {
  const other = profiles.find((p) => p.id !== userId)

  if (!other) {
    return (
      <div style={cardStyle}>
        <p>Waiting for your partner to sign up.</p>
      </div>
    )
  }

  const net = calculateBalance(expenses, settlements, userId)

  let message
  let color
  if (net > 0) {
    message = `${other.name} owes you ${money.format(net)}`
    color = 'seagreen'
  } else if (net < 0) {
    message = `You owe ${other.name} ${money.format(-net)}`
    color = 'crimson'
  } else {
    message = 'All settled up 🎉'
    color = 'inherit'
  }

  return (
  <div style={cardStyle}>
    <div style={{ fontSize: 13, opacity: 0.7 }}>Balance</div>
    <div style={{ fontSize: 22, fontWeight: 700, color }}>{message}</div>
    {net !== 0 && (
      <SettleUp net={net} other={other} userId={userId} onSettled={onSettled} />
    )}
  </div>
)
}

const cardStyle = {
  border: '1px solid #8884',
  borderRadius: 12,
  padding: 16,
  margin: '16px 0',
  textAlign: 'center',
}