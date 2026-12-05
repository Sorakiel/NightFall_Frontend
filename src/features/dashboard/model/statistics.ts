import type { Payment } from '../../../demoData'
import { todayDate } from '../../ledger/schedule'
import type { DashboardModel } from './selectors'

export function createStatistics(
	data: DashboardModel,
	payments: Payment[],
	now = new Date(),
) {
	const categories = new Map<string, number>()
	let paidCount = 0

	for (const payment of data.current) {
		if (!payment.paid) continue
		const category = payment.category || 'Без категории'
		categories.set(category, (categories.get(category) ?? 0) + payment.amount)
		paidCount += 1
	}

	const today = todayDate(now)
	const endOfWeek = new Date(now)
	endOfWeek.setDate(endOfWeek.getDate() + 6)
	const lastDay = todayDate(endOfWeek)
	const attention = payments
		.filter(
			({ paid, date, automatic }) =>
				!paid && date && (date < today || (!automatic && date <= lastDay)),
		)
		.sort((a, b) => a.date.localeCompare(b.date))
		.map((payment) => ({
			payment,
			overdue: payment.date < today,
		}))

	return {
		categories: [...categories].sort((a, b) => b[1] - a[1]),
		paidCount,
		attention,
	}
}
