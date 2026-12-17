import type { Payment } from '../../finance'

export const units = {
	day: 'дн.',
	week: 'нед.',
	month: 'мес.',
	year: 'г.',
}

export type LedgerFilter = 'all' | 'paid' | 'pending' | 'automatic' | 'manual'
export type SortOrder = 'newest' | 'oldest' | 'due'

export type Period = { count: number; unit: keyof typeof units }
export type Subscription = {
	id: string
	name: string
	amount: number
	category: string
	date: string
	automatic: boolean
	period: Period
	scheduledThrough?: string
}
export type EntryFields = {
	name: string
	amount: number
	category: string
	date: string
	automatic: boolean
	paid: boolean
	period: Period
}

export type LedgerEntry = Subscription | Payment
export type Ledger = { subscriptions: Subscription[]; payments: Payment[] }
export type EntryKind = 'subscriptions' | 'payments'

export const subscriptionsHref = '#subscriptions'
export const paymentsHref = '#subscriptions/payments'

export function periodLabel({ count, unit }: Period) {
	if (count === 1) {
		return {
			day: 'Ежедневно',
			week: 'Еженедельно',
			month: 'Ежемесячно',
			year: 'Ежегодно',
		}[unit]
	}
	return `Раз в ${count} ${units[unit]}`
}

export function entryPayload(kind: EntryKind, fields: EntryFields) {
	const { name, category, amount, date, automatic, period, paid } = fields
	const common = {
		name: name.trim(),
		category: category.trim(),
		amount,
		date: date || null,
		automatic,
	}
	return kind === 'subscriptions' ? { ...common, period } : { ...common, paid }
}
