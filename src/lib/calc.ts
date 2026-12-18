import type { QItem } from '../types'

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function totals(items: Pick<QItem, 'quantity' | 'unit_price'>[], discountPct: number) {
  const subtotal = round2(items.reduce((s, i) => s + i.quantity * i.unit_price, 0))
  const pct = Math.min(100, Math.max(0, discountPct || 0))
  const discount = round2((subtotal * pct) / 100)
  return { subtotal, discount, total: round2(subtotal - discount) }
}

export const money = (n: number, cur: string) =>
  `${cur} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
