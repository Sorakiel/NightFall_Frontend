import type { EntryFields, EntryKind, Ledger, LedgerEntry } from './model'
import { todayDate } from './schedule'

export function saveLedgerEntry(
	ledger: Ledger,
	kind: EntryKind,
	fields: EntryFields,
	previous?: LedgerEntry,
): Ledger {
	const id = previous?.id ?? crypto.randomUUID()
	const { period, paid, ...common } = fields
	if (kind === 'subscriptions') {
		const oldSubscription =
			previous && 'period' in previous ? previous : undefined
		const sameSchedule =
			oldSubscription &&
			oldSubscription.date === common.date &&
			oldSubscription.period.unit === period.unit &&
			oldSubscription.period.count === period.count
		const entry = {
			...common,
			id,
			period,
			scheduledThrough: sameSchedule
				? oldSubscription.scheduledThrough
				: undefined,
		}
		const today = todayDate()
		const payments = ledger.payments
			.map((payment) => {
				if (
					payment.subscriptionId !== id ||
					!payment.generated ||
					payment.paid ||
					payment.date < today
				)
					return payment
				if (!sameSchedule) return null
				return { ...payment, ...common, date: payment.date }
			})
			.filter((payment) => payment !== null)
		return {
			...ledger,
			payments,
			subscriptions: previous
				? ledger.subscriptions.map((item) => (item.id === id ? entry : item))
				: [entry, ...ledger.subscriptions],
		}
	} else {
		const oldPayment = previous && 'brand' in previous ? previous : undefined
		const entry = {
			...common,
			id,
			paid,
			subscriptionId: oldPayment?.subscriptionId,
			brand: oldPayment?.brand ?? 'custom',
			mark: oldPayment?.mark ?? common.name[0].toUpperCase(),
		}
		return {
			...ledger,
			payments: previous
				? ledger.payments.map((item) => (item.id === id ? entry : item))
				: [entry, ...ledger.payments],
		}
	}
}

export function deleteLedgerEntry(ledger: Ledger, entry: LedgerEntry): Ledger {
	const today = todayDate()
	return 'period' in entry
		? {
				...ledger,
				payments: ledger.payments.filter(
					(payment) =>
						!(
							payment.subscriptionId === entry.id &&
							payment.generated &&
							!payment.paid &&
							payment.date >= today
						),
				),
				subscriptions: ledger.subscriptions.filter(
					(item) => item.id !== entry.id,
				),
			}
		: {
				...ledger,
				payments: ledger.payments.filter((item) => item.id !== entry.id),
			}
}
