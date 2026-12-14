const money = new Intl.NumberFormat('es-VE', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' })
const shortDate = new Intl.DateTimeFormat('es-VE', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Caracas' })
const dateTime = new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Caracas' })

export const formatMoney = (value: number) => money.format(value)
export const formatDate = (value: Date | string) => shortDate.format(new Date(value))
export const formatDateTime = (value: Date | string) => dateTime.format(new Date(value))
