export function calculateBalance(expenses, settlements, meId) {
  let net = 0

  for (const x of expenses) {
    if (!x.is_shared) continue

    const amount = Number(x.amount)
    const payerShare = Number(x.payer_share) / 100
    const owedToPayer = amount * (1 - payerShare)

    if (x.paid_by === meId) net += owedToPayer
    else net -= owedToPayer
  }

  for (const s of settlements) {
    const amount = Number(s.amount)
    if (s.from_user === meId) net += amount
    else if (s.to_user === meId) net -= amount
  }

  return Math.round(net * 100) / 100
}
// How much of an expense is "mine" (my share of shared + my own personal)
export function myShare(x, meId) {
  const amount = Number(x.amount)
  if (!x.is_shared) return x.paid_by === meId ? amount : 0
  const payerShare = Number(x.payer_share) / 100
  return x.paid_by === meId ? amount * payerShare : amount * (1 - payerShare)
}