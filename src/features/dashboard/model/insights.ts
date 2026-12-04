import { currency, fullDate } from '../../../demoData'
import type { Insight } from './types'
import type { DashboardModel } from './selectors'
export function createInsights(data: DashboardModel): Insight[] {
	const {
		next,
		manual,
		categoryTotals,
		total,
		change,
		changePercent,
		monthlyPlans,
		monthIndex,
	} = data
	const leadingCategory = categoryTotals[0]
	const insights: Insight[] = [
		{
			label: 'Ближайшее',
			title: next?.name ?? 'Все платежи месяца оплачены',
			detail: next
				? `${fullDate(next.date)} · ${next.automatic ? 'Автосписание' : 'Оплатить вручную'}`
				: 'Можно спокойно планировать следующий месяц',
			value: next ? currency(next.amount) : undefined,
			href: '#dashboard/expense',
			linkLabel: 'Открыть ближайшие платежи',
		},
		{
			label: 'Требует внимания',
			title: manual.length ? 'Требуется оплатить' : 'Ручных оплат не осталось',
			detail: manual.length
				? manual.map((payment) => payment.name).join(', ')
				: 'Все платежи без автосписания уже отмечены',
			value: manual.length
				? currency(manual.reduce((sum, payment) => sum + payment.amount, 0))
				: undefined,
			href: '#dashboard/expense',
			linkLabel: 'Открыть платежи без автосписания',
		},
		{
			label: 'Главная категория',
			title: leadingCategory
				? `${leadingCategory.category} - самая большая статья расходов`
				: 'Расходов пока нет',
			detail: leadingCategory
				? `${Math.round((leadingCategory.amount / total) * 100)}% от плана месяца`
				: 'Главная категория появится после добавления платежей',
			value: leadingCategory ? currency(leadingCategory.amount) : undefined,
			href: '#dashboard/balance',
			linkLabel: 'Открыть расходы по категориям',
		},
		{
			label: 'Динамика расходов',
			title:
				change === null
					? 'Начало вашей истории расходов'
					: `План ${change >= 0 ? 'выше' : 'ниже'} прошлого месяца на ${changePercent}%`,
			detail:
				change === null
					? 'Первый месяц в демонстрационной истории'
					: `В прошлом месяце: ${currency(monthlyPlans[monthIndex - 1])}`,
			value: currency(total),
			href: '#dashboard/history',
			linkLabel: 'Открыть сравнение расходов по месяцам',
		},
	]
	return insights
}
