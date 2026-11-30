import { months, payments } from '../../../demoData'
export function createDashboardModel(month: string) {
	const current = payments.filter((payment) => payment.date.startsWith(month))
	const total = current.reduce((sum, payment) => sum + payment.amount, 0)
	const paid = current
		.filter((payment) => payment.paid)
		.reduce((sum, payment) => sum + payment.amount, 0)
	const percent = total ? Math.round((paid / total) * 100) : 0
	const arcGap =
		percent > 0 && percent < 100
			? Math.min(0.9, percent / 2, (100 - percent) / 2)
			: 0
	const upcoming = current.filter((payment) => !payment.paid)
	const monthlyTotals = months.map((item) =>
		payments
			.filter((payment) => payment.date.startsWith(item) && payment.paid)
			.reduce((sum, payment) => sum + payment.amount, 0),
	)
	const chartMax = Math.ceil(Math.max(...monthlyTotals) / 2000) * 2000
	const monthlyPlans = months.map((item) =>
		payments
			.filter((payment) => payment.date.startsWith(item))
			.reduce((sum, payment) => sum + payment.amount, 0),
	)
	const trendMin = Math.min(...monthlyPlans)
	const trendRange = Math.max(...monthlyPlans) - trendMin || 1
	const trendPoints = monthlyPlans.map((amount, index) => ({
		x: 12 + index * 48,
		y: 82 - ((amount - trendMin) / trendRange) * 54,
	}))
	const monthIndex = months.indexOf(month)
	const change = monthIndex ? total - monthlyPlans[monthIndex - 1] : null
	const changePercent = monthIndex
		? Math.abs(
				((change ?? 0) / monthlyPlans[monthIndex - 1]) * 100,
			).toLocaleString('ru-RU', { maximumFractionDigits: 1 })
		: null
	const selectedPoint = trendPoints[monthIndex]
	const trendPath = trendPoints.reduce((path, point, index) => {
		if (!index) return `M ${point.x} ${point.y}`
		const previous = trendPoints[index - 1]
		// Обе контрольные точки лежат на середине интервала, чтобы линия сглаживалась без выбросов за значения.
		const midpoint = (previous.x + point.x) / 2
		return `${path} C ${midpoint} ${previous.y}, ${midpoint} ${point.y}, ${point.x} ${point.y}`
	}, '')
	const next = upcoming[0]
	const manual = upcoming.filter((payment) => !payment.automatic)
	const categoryTotals = [
		...new Set(current.map((payment) => payment.category)),
	]
		.map((category) => ({
			category,
			amount: current
				.filter((payment) => payment.category === category)
				.reduce((sum, payment) => sum + payment.amount, 0),
		}))
		.sort((a, b) => b.amount - a.amount)
	const categories = [...new Set(current.map((payment) => payment.category))]
	return {
		current,
		total,
		paid,
		percent,
		arcGap,
		upcoming,
		monthlyTotals,
		chartMax,
		monthlyPlans,
		trendPoints,
		monthIndex,
		change,
		changePercent,
		selectedPoint,
		trendPath,
		next,
		manual,
		categoryTotals,
		categories,
	}
}
export type DashboardModel = ReturnType<typeof createDashboardModel>
