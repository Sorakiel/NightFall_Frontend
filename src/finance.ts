export interface Payment {
	id: string
	subscriptionId?: string
	generated?: boolean
	name: string
	category: string
	amount: number
	date: string
	paid: boolean
	automatic: boolean
	brand: string
	mark: string
}

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
	style: 'currency',
	currency: 'RUB',
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
})

const rublesFormatter = new Intl.NumberFormat('ru-RU', {
	style: 'currency',
	currency: 'RUB',
	maximumFractionDigits: 0,
})

const shortMonthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'short' })
const monthFormatter = new Intl.DateTimeFormat('ru-RU', {
	month: 'long',
	year: 'numeric',
})
const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
})

export const currency = (amount: number) =>
	(Number.isInteger(amount) ? rublesFormatter : currencyFormatter).format(
		amount,
	)

export function monthLabel(month: string, short = false) {
	const date = new Date(`${month}-01T12:00:00`)
	const label = (short ? shortMonthFormatter : monthFormatter).format(date)
	return label.charAt(0).toUpperCase() + label.slice(1).replace(' г.', '')
}

export const fullDate = (date: string) =>
	date ? dateFormatter.format(new Date(`${date}T12:00:00`)) : 'Дата не указана'

const moscowDate = new Intl.DateTimeFormat('sv-SE', {
	timeZone: 'Europe/Moscow',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
})
export const todayDate = (now = new Date()) => moscowDate.format(now)
