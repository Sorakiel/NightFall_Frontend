import { fullDate } from './demoData'
import type { Payment } from './demoData'

export function normalizeSearch(text: string) {
	return text.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е')
}

export function matchesPaymentSearch(
	{ name, category, date }: Pick<Payment, 'name' | 'category' | 'date'>,
	query: string,
) {
	return (
		!query ||
		normalizeSearch(`${name} ${category} ${date} ${fullDate(date)}`).includes(
			query,
		)
	)
}
