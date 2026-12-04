import { months } from '../../../demoData'
import type { Payment } from '../../../demoData'

function sumPayments(items: Payment[]) {
	return items.reduce((sum, payment) => sum + payment.amount, 0)
}

function monthsEndingAt(month: string) {
	const [year, part] = month.split('-').map(Number)
	const start = Math.max(12, year * 12 + part - 6)
	return Array.from({ length: 6 }, (_, index) => {
		const date = new Date(0)
		date.setUTCFullYear(0, start + index, 1)
		return date.toISOString().slice(0, 7)
	})
}

export function createDashboardModel(month: string, payments: Payment[]) {
	const current = payments.filter((payment) => payment.date.startsWith(month))
	const total = sumPayments(current)
	const paid = sumPayments(current.filter((payment) => payment.paid))
	const percent = total ? Math.round((paid / total) * 100) : 0
	const upcoming = current
		.filter((payment) => !payment.paid)
		.sort((a, b) => a.date.localeCompare(b.date))
	const chartMonths = months.includes(month) ? months : monthsEndingAt(month)
	const monthlySummary = chartMonths.map((item) => {
		const items = payments.filter((payment) => payment.date.startsWith(item))
		return {
			total: sumPayments(items),
			paid: sumPayments(items.filter((payment) => payment.paid)),
		}
	})
	const monthlyTotals = monthlySummary.map((item) => item.paid)
	const monthlyPlans = monthlySummary.map((item) => item.total)
	const chartMax = Math.max(
		2000,
		Math.ceil(Math.max(...monthlyTotals) / 2000) * 2000,
	)
	const trendMin = Math.min(...monthlyPlans)
	const trendRange = Math.max(...monthlyPlans) - trendMin || 1
	const trendPoints = monthlyPlans.map((amount, index) => ({
		x: 12 + index * 48,
		y: 82 - ((amount - trendMin) / trendRange) * 54,
	}))
	const trendPath = trendPoints.reduce((path, point, index) => {
		if (index === 0) return `M ${point.x} ${point.y}`
		const previous = trendPoints[index - 1]
		// Обе контрольные точки лежат на середине интервала, чтобы линия сглаживалась без выбросов за значения.
		const midpoint = (previous.x + point.x) / 2
		return `${path} C ${midpoint} ${previous.y}, ${midpoint} ${point.y}, ${point.x} ${point.y}`
	}, '')
	const monthIndex = chartMonths.indexOf(month)
	const previousTotal = monthlyPlans[monthIndex - 1]
	const change = previousTotal ? total - previousTotal : null
	const changePercent = previousTotal
		? Math.abs(((change ?? 0) / previousTotal) * 100).toLocaleString('ru-RU', {
				maximumFractionDigits: 1,
			})
		: null
	const categoryAmounts = new Map<string, number>()
	for (const payment of current) {
		const category = payment.category || 'Без категории'
		categoryAmounts.set(
			category,
			(categoryAmounts.get(category) ?? 0) + payment.amount,
		)
	}
	const categoryTotals = [...categoryAmounts]
		.map(([category, amount]) => ({ category, amount }))
		.sort((a, b) => b.amount - a.amount)

	return {
		current,
		total,
		paid,
		percent,
		upcoming,
		chartMonths,
		monthlyTotals,
		chartMax,
		monthlyPlans,
		trendPoints,
		monthIndex,
		change,
		changePercent,
		trendPath,
		next: upcoming[0],
		manual: upcoming.filter((payment) => !payment.automatic),
		categoryTotals,
		categories: [...categoryAmounts.keys()],
	}
}

export type DashboardModel = ReturnType<typeof createDashboardModel>
