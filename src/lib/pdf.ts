import type { Quotation } from '../types'
import { totals, money } from './calc'

// Built-in PDF fonts are Latin-only: Urdu-script text is not rendered in PDFs.
export async function downloadPdf(q: Quotation) {
  const { jsPDF } = await import('jspdf')
  const d = new jsPDF()
  let y = 22
  d.setFontSize(22); d.setTextColor(124, 58, 237); d.text('QUOTATION', 14, y)
  d.setFontSize(10); d.setTextColor(20, 18, 58)
  y += 9; d.text(`No: ${q.number}`, 14, y); d.text(`Date: ${new Date(q.created_at).toLocaleDateString('en-GB')}`, 150, y)
  y += 10; d.text(`To: ${q.client_name}`, 14, y)
  if (q.client_company) { y += 5; d.text(q.client_company, 14, y) }
  if (q.client_email) { y += 5; d.text(q.client_email, 14, y) }
  y += 12
  d.setFont('helvetica', 'bold')
  d.text('Description', 14, y); d.text('Qty', 112, y); d.text('Unit price', 132, y); d.text('Amount', 168, y)
  d.setFont('helvetica', 'normal'); d.line(14, y + 2, 196, y + 2); y += 9
  for (const i of q.quotation_items) {
    const lines = d.splitTextToSize(i.description, 90)
    d.text(lines, 14, y); d.text(String(i.quantity), 112, y)
    d.text(money(i.unit_price, q.currency), 132, y); d.text(money(i.quantity * i.unit_price, q.currency), 168, y)
    y += lines.length * 5 + 3
    if (y > 265) { d.addPage(); y = 20 }
  }
  const t = totals(q.quotation_items, q.discount_percent)
  d.line(120, y, 196, y); y += 7
  d.text('Subtotal', 120, y); d.text(money(t.subtotal, q.currency), 168, y)
  y += 6; d.text(`Discount (${q.discount_percent}%)`, 120, y); d.text('-' + money(t.discount, q.currency), 168, y)
  y += 8; d.setFont('helvetica', 'bold'); d.text('Total', 120, y); d.text(money(t.total, q.currency), 168, y)
  d.save(`${q.number.replace(/[^\w-]/g, '_')}.pdf`)
}
