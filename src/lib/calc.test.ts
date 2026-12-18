import { describe, it, expect } from 'vitest'
import { totals } from './calc'

describe('quotation totals', () => {
  it('sums items with no discount', () => {
    expect(totals([{ quantity: 2, unit_price: 50 }, { quantity: 1, unit_price: 25.5 }], 0)).toEqual({ subtotal: 125.5, discount: 0, total: 125.5 })
  })
  it('applies percentage discount', () => {
    expect(totals([{ quantity: 3, unit_price: 100 }], 10)).toEqual({ subtotal: 300, discount: 30, total: 270 })
  })
  it('rounds to 2 decimals', () => {
    expect(totals([{ quantity: 3, unit_price: 0.1 }], 0).total).toBe(0.3)
  })
  it('clamps invalid discounts', () => {
    expect(totals([{ quantity: 1, unit_price: 100 }], 150).total).toBe(0)
    expect(totals([{ quantity: 1, unit_price: 100 }], -5).total).toBe(100)
  })
  it('handles empty list', () => {
    expect(totals([], 10).total).toBe(0)
  })
})
