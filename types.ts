export interface Client { id: string; name: string; email: string | null; phone: string | null; company: string | null; created_at: string }
export interface Note { id: string; client_id: string; body: string; created_at: string }
export interface Reminder { id: string; client_id: string; title: string; due_at: string; completed: boolean; created_at: string; clients?: { name: string } | null }
export interface QItem { id?: string; description: string; quantity: number; unit_price: number }
export interface Quotation {
  id: string; number: string; client_id: string | null; client_name: string; client_email: string | null
  client_company: string | null; currency: 'USD' | 'PKR'; discount_percent: number; created_at: string
  quotation_items: QItem[]
}
