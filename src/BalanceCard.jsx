import { calculateBalance } from './balance'
import SettleUp from './SettleUp'

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function BalanceCard({ expenses, settlements, profiles, userId, onSettled }) {
  const other = profiles.find((p) => p.id !== userId)

  if (!other) {
    return (
      <div className="card balance">
        <p className="muted">Waiting for your partner to sign up.</p>
      </div>
    )
  }

  const net = calculateBalance(expenses, settlements, userId)

  let message = 'All settled up 🎉'
  let tone = ''
  if (net > 0) {
    message = `${other.name} owes you ${money.format(net)}`
    tone = 'good'
  } else if (net < 0) {
    message = `You owe ${other.name} ${money.format(-net)}`
    tone = 'bad'
  }

  return (
    <div className="card balance">
      <div className="muted small">Balance</div>
      <div className={`balance-amount ${tone}`}>{message}</div>
      {net !== 0 && (
        <SettleUp net={net} other={other} userId={userId} onSettled={onSettled} />
      )}
    </div>
  )
}