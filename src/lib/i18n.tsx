import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'ur'
const en = {
  tagline: 'Manage Clients. Never Miss Follow-ups.', heroSub: 'A simple client, reminder and quotation tool for freelancers, agencies and small businesses.',
  getStarted: 'Get started free', login: 'Log in', signup: 'Sign up', logout: 'Log out', email: 'Email', password: 'Password', fullName: 'Full name',
  forgot: 'Forgot password?', sendReset: 'Send reset link', resetSent: 'If that email exists, a reset link has been sent.', checkEmail: 'Check your email to confirm your account.',
  newPassword: 'New password', updatePassword: 'Update password', passwordUpdated: 'Password updated.', needLink: 'Open the reset link from your email first.',
  save: 'Save', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', add: 'Add', search: 'Search clients…', back: 'Back',
  dashboard: 'Dashboard', clients: 'Clients', reminders: 'Reminders', notes: 'Notes', quotations: 'Quotations', pricing: 'Pricing', settings: 'Settings',
  totalClients: 'Total clients', pendingFollowups: 'Pending follow-ups', totalQuotations: 'Total quotations', recentActivity: 'Recent activity', noData: 'Nothing here yet.',
  name: 'Name', phone: 'Phone', company: 'Company', firstNote: 'Note (optional)', addClient: 'Add client', editClient: 'Edit client',
  addNote: 'Add note', client: 'Client', title: 'Title', dueAt: 'Date & time', overdue: 'Overdue', upcoming: 'Upcoming', completed: 'Completed', markDone: 'Mark done',
  addReminder: 'Add reminder', newQuotation: 'New quotation', number: 'Quotation no.', items: 'Items', description: 'Description', quantity: 'Qty', unitPrice: 'Unit price',
  discount: 'Discount %', subtotal: 'Subtotal', total: 'Total', currency: 'Currency', saveQuotation: 'Save quotation', downloadPdf: 'Download PDF', proOnly: 'PDF is a Pro feature',
  free: 'Free', pro: 'Pro', perMonth: '/month', currentPlan: 'Current plan', upgrade: 'Upgrade to Pro', paymentsOff: 'Payments are not enabled yet.',
  limitReached: 'Free plan limit reached. Upgrade to Pro to add more.', language: 'Language', plan: 'Plan', confirmDelete: 'Delete this item? This cannot be undone.',
  required: 'Please fill the required fields.', invalidEmail: 'Enter a valid email.', invalidPhone: 'Enter a valid phone number.', passShort: 'Password must be at least 8 characters.',
  selectClient: 'Select client', addItem: 'Add item', noAccount: "Don't have an account?", haveAccount: 'Already have an account?', configMissing: 'Supabase is not configured. Copy .env.example to .env and add your project URL and anon key.',
  fd1: 'See clients, follow-ups and quotations at a glance.', fd2: 'Keep every contact in one searchable place.', fd3: 'Set date-and-time reminders and see what is overdue.', fd4: 'Save notes on every client.', fd5: 'Create quotations with discounts and download PDFs.',
  freeF: '10 clients · 5 active reminders · Basic quotations', proF: 'Unlimited clients · reminders · quotations · PDF downloads', region: 'Region', international: 'International', pakistan: 'Pakistan',
  freePlan: 'Free plan: 10 clients, 5 active reminders.', proPlan: 'Pro plan: unlimited.', bestFor: 'For freelancers, agencies & small businesses', saved: 'Saved.', date: 'Date', due: 'Due', actClient: 'Client added', actReminder: 'Reminder', actQuote: 'Quotation',
  forClient: 'For', openClient: 'Open',
}
const ur: typeof en = {
  tagline: 'کلائنٹس سنبھالیں۔ فالو اپ کبھی نہ بھولیں۔', heroSub: 'فری لانسرز، ایجنسیوں اور چھوٹے کاروبار کے لیے کلائنٹس، ریمائنڈرز اور کوٹیشنز کا آسان ٹول۔',
  getStarted: 'مفت شروع کریں', login: 'لاگ اِن', signup: 'سائن اپ', logout: 'لاگ آؤٹ', email: 'ای میل', password: 'پاس ورڈ', fullName: 'پورا نام',
  forgot: 'پاس ورڈ بھول گئے؟', sendReset: 'ری سیٹ لنک بھیجیں', resetSent: 'اگر یہ ای میل موجود ہے تو ری سیٹ لنک بھیج دیا گیا ہے۔', checkEmail: 'اکاؤنٹ کی تصدیق کے لیے اپنی ای میل دیکھیں۔',
  newPassword: 'نیا پاس ورڈ', updatePassword: 'پاس ورڈ تبدیل کریں', passwordUpdated: 'پاس ورڈ تبدیل ہو گیا۔', needLink: 'پہلے اپنی ای میل میں موجود ری سیٹ لنک کھولیں۔',
  save: 'محفوظ کریں', cancel: 'منسوخ', edit: 'ترمیم', delete: 'حذف کریں', add: 'شامل کریں', search: 'کلائنٹ تلاش کریں…', back: 'واپس',
  dashboard: 'ڈیش بورڈ', clients: 'کلائنٹس', reminders: 'ریمائنڈرز', notes: 'نوٹس', quotations: 'کوٹیشنز', pricing: 'قیمتیں', settings: 'سیٹنگز',
  totalClients: 'کل کلائنٹس', pendingFollowups: 'زیرِ التوا فالو اپ', totalQuotations: 'کل کوٹیشنز', recentActivity: 'حالیہ سرگرمی', noData: 'ابھی کچھ نہیں۔',
  name: 'نام', phone: 'فون', company: 'کمپنی', firstNote: 'نوٹ (اختیاری)', addClient: 'کلائنٹ شامل کریں', editClient: 'کلائنٹ میں ترمیم',
  addNote: 'نوٹ شامل کریں', client: 'کلائنٹ', title: 'عنوان', dueAt: 'تاریخ اور وقت', overdue: 'تاخیر شدہ', upcoming: 'آنے والے', completed: 'مکمل', markDone: 'مکمل کریں',
  addReminder: 'ریمائنڈر شامل کریں', newQuotation: 'نئی کوٹیشن', number: 'کوٹیشن نمبر', items: 'آئٹمز', description: 'تفصیل', quantity: 'مقدار', unitPrice: 'فی یونٹ قیمت',
  discount: 'رعایت %', subtotal: 'ذیلی کل', total: 'کل', currency: 'کرنسی', saveQuotation: 'کوٹیشن محفوظ کریں', downloadPdf: 'PDF ڈاؤن لوڈ', proOnly: 'PDF پرو فیچر ہے',
  free: 'مفت', pro: 'پرو', perMonth: '/ماہ', currentPlan: 'موجودہ پلان', upgrade: 'پرو میں اپ گریڈ کریں', paymentsOff: 'ادائیگی ابھی فعال نہیں ہے۔',
  limitReached: 'مفت پلان کی حد پوری ہو گئی۔ مزید کے لیے پرو میں اپ گریڈ کریں۔', language: 'زبان', plan: 'پلان', confirmDelete: 'کیا اسے حذف کریں؟ یہ واپس نہیں ہو سکتا۔',
  required: 'براہِ کرم ضروری خانے پُر کریں۔', invalidEmail: 'درست ای میل درج کریں۔', invalidPhone: 'درست فون نمبر درج کریں۔', passShort: 'پاس ورڈ کم از کم 8 حروف کا ہونا چاہیے۔',
  selectClient: 'کلائنٹ منتخب کریں', addItem: 'آئٹم شامل کریں', noAccount: 'اکاؤنٹ نہیں ہے؟', haveAccount: 'پہلے سے اکاؤنٹ ہے؟', configMissing: 'Supabase سیٹ اپ نہیں ہے۔ .env.example کو .env میں کاپی کر کے اپنا URL اور anon key شامل کریں۔',
  fd1: 'کلائنٹس، فالو اپ اور کوٹیشنز ایک نظر میں۔', fd2: 'ہر رابطہ ایک جگہ، تلاش کے ساتھ۔', fd3: 'تاریخ اور وقت کے ریمائنڈرز اور تاخیر شدہ کام۔', fd4: 'ہر کلائنٹ کے لیے نوٹس محفوظ کریں۔', fd5: 'رعایت کے ساتھ کوٹیشن بنائیں اور PDF ڈاؤن لوڈ کریں۔',
  freeF: '10 کلائنٹس · 5 فعال ریمائنڈرز · بنیادی کوٹیشنز', proF: 'لامحدود کلائنٹس · ریمائنڈرز · کوٹیشنز · PDF ڈاؤن لوڈ', region: 'علاقہ', international: 'بین الاقوامی', pakistan: 'پاکستان',
  freePlan: 'مفت پلان: 10 کلائنٹس، 5 فعال ریمائنڈرز۔', proPlan: 'پرو پلان: لامحدود۔', bestFor: 'فری لانسرز، ایجنسیوں اور چھوٹے کاروبار کے لیے', saved: 'محفوظ ہو گیا۔', date: 'تاریخ', due: 'مقررہ وقت', actClient: 'کلائنٹ شامل ہوا', actReminder: 'ریمائنڈر', actQuote: 'کوٹیشن',
  forClient: 'برائے', openClient: 'کھولیں',
}
const dict = { en, ur }
export type Key = keyof typeof en

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; fmt: (iso: string) => string }
const LangCtx = createContext<Ctx>(null as unknown as Ctx)
export const useLang = () => useContext(LangCtx)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('lang') === 'ur' ? 'ur' : 'en'))
  const setLang = (l: Lang) => { localStorage.setItem('lang', l); setLangState(l) }
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr' }, [lang])
  const t = (k: Key) => dict[lang][k] ?? dict.en[k] ?? k
  const fmt = (iso: string) => new Date(iso).toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })
  return <LangCtx.Provider value={{ lang, setLang, t, fmt }}>{children}</LangCtx.Provider>
}
