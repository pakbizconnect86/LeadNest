export const errText = (e: { message?: string } | null, limitMsg: string) =>
  !e ? '' : e.message?.includes('PLAN_LIMIT') ? limitMsg : e.message ?? 'Error'
