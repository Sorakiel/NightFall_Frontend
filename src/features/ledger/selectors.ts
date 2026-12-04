import { matchesPaymentSearch, normalizeSearch } from '../../paymentSearch'
import type { EntryKind, Ledger, LedgerFilter, SortOrder } from './model'

export function selectLedgerRows(
	ledger: Ledger,
	kind: EntryKind,
	query: string,
	filter: LedgerFilter,
	sortOrder: SortOrder,
) {
	const entries =
		kind === 'payments'
			? ledger.payments.filter((payment) => !payment.subscriptionId)
			: ledger.subscriptions
	const normalized = normalizeSearch(query)
	const visible = entries.filter((entry) => {
		if (filter !== 'all') {
			const entryFilter =
				'paid' in entry
					? entry.paid
						? 'paid'
						: 'pending'
					: entry.automatic
						? 'automatic'
						: 'manual'
			if (entryFilter !== filter) return false
		}
		return matchesPaymentSearch(entry, normalized)
	})
	visible.sort((a, b) => {
		if (sortOrder === 'due' && 'paid' in a && 'paid' in b) {
			if (a.paid !== b.paid) return Number(a.paid) - Number(b.paid)
			if (!a.date || !b.date) return Number(!a.date) - Number(!b.date)
			return a.paid
				? b.date.localeCompare(a.date)
				: a.date.localeCompare(b.date)
		}
		if (!a.date || !b.date) return Number(!a.date) - Number(!b.date)
		return sortOrder === 'newest'
			? b.date.localeCompare(a.date)
			: a.date.localeCompare(b.date)
	})
	return visible
}

export function selectLedgerCategories(ledger: Ledger) {
	return [
		...new Set(
			[...ledger.subscriptions, ...ledger.payments]
				.map((item) => item.category)
				.filter(Boolean),
		),
	].sort((a, b) => a.localeCompare(b, 'ru'))
}
