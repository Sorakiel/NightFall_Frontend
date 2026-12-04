import { months, payments } from '../../demoData'
import type { Payment } from '../../demoData'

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

const standaloneDemoBrands = new Set(['gas', 'home'])

const demoSubscriptions: Subscription[] = payments
	.filter((payment) => payment.date.startsWith(months.at(-1)!))
	.map(({ brand, name, amount, category, date, automatic }) => ({
		id: brand,
		name,
		amount,
		category,
		date,
		automatic,
		period: { count: 1, unit: 'month' },
	}))

export const initialLedger: Ledger = {
	subscriptions: demoSubscriptions.filter(
		({ id }) => !standaloneDemoBrands.has(id),
	),
	payments: payments.map((payment) => ({
		...payment,
		subscriptionId: standaloneDemoBrands.has(payment.brand)
			? undefined
			: payment.brand,
	})),
}

const demoPaymentBrands = new Map(payments.map(({ id, brand }) => [id, brand]))

export function migrateLedger(ledger: Ledger): Ledger {
	// Переносим только неизменённые примеры. Историю и правки пользователя сохраняем.
	const moved = new Set(
		ledger.subscriptions
			.filter((subscription) => {
				const demo = demoSubscriptions.find(({ id }) => id === subscription.id)
				return (
					demo &&
					standaloneDemoBrands.has(demo.id) &&
					subscription.name === demo.name &&
					subscription.amount === demo.amount &&
					subscription.category === demo.category &&
					subscription.date === demo.date &&
					subscription.automatic === demo.automatic &&
					subscription.period.count === demo.period.count &&
					subscription.period.unit === demo.period.unit &&
					!ledger.payments.some(
						(payment) =>
							payment.subscriptionId === subscription.id &&
							!demoPaymentBrands.has(payment.id),
					)
				)
			})
			.map(({ id }) => id),
	)

	return {
		subscriptions: ledger.subscriptions.filter(({ id }) => !moved.has(id)),
		payments: ledger.payments.map((payment) => {
			const demoBrand = demoPaymentBrands.get(payment.id)
			if (!demoBrand) return payment
			const link = payment.subscriptionId ?? demoBrand
			return {
				...payment,
				subscriptionId:
					link === demoBrand && moved.has(demoBrand) ? undefined : link,
			}
		}),
	}
}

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
