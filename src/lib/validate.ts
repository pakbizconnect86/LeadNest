export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254
export const phoneOk = (v: string) => /^[+0-9 ()-]{6,30}$/.test(v)
export const isPakistan = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Karachi' } catch { return false }
}
