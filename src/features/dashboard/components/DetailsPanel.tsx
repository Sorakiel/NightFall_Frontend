import { currency, fullDate, monthLabel, months } from '../../../demoData'

import type { DashboardModel } from '../model/selectors'
import type { View } from '../model/types'
export function DetailsPanel({
	data,
	view,
	onMonthChange,
}: {
	data: DashboardModel
	view: View
	onMonthChange: (month: string) => void
}) {
	const {
		current,
		total,
		paid,
		upcoming,
		monthlyTotals,
		monthlyPlans,
		categoryTotals,
	} = data
	return (
		<section
			className='detail-data dash-card'
			aria-label='Подробные данные раздела'
		>
			<div className='detail-metrics'>
				<div>
					<span>План месяца</span>
					<strong>{currency(total)}</strong>
				</div>
				<div>
					<span>Оплачено</span>
					<strong>{currency(paid)}</strong>
				</div>
				<div>
					<span>Осталось оплатить</span>
					<strong>{currency(total - paid)}</strong>
				</div>
			</div>
			{view === 'balance' && (
				<>
					<h3>Расходы по категориям</h3>
					<div className='detail-rows'>
						{categoryTotals.map(({ category, amount }) => (
							<div key={category}>
								<strong>{category}</strong>
								<span>
									{
										current.filter((payment) => payment.category === category)
											.length
									}{' '}
									платежей
								</span>
								<strong>{currency(amount)}</strong>
							</div>
						))}
					</div>
				</>
			)}
			{view === 'expense' && (
				<>
					<h3>
						{upcoming.length ? 'Осталось оплатить' : 'Все платежи оплачены'}
					</h3>
					<div className='detail-rows'>
						{(upcoming.length ? upcoming : current).map((payment) => (
							<div key={payment.id}>
								<strong>{payment.name}</strong>
								<span>
									{fullDate(payment.date)} ·{' '}
									{payment.paid
										? 'Оплачено'
										: payment.automatic
											? 'Автосписание'
											: 'Ручная оплата'}
								</span>
								<strong>{currency(payment.amount)}</strong>
							</div>
						))}
					</div>
				</>
			)}
			{view === 'history' && (
				<>
					<h3>Сводка за шесть месяцев</h3>
					<div className='detail-rows'>
						{months.map((item, index) => (
							<div key={item}>
								<a
									href='#dashboard/history'
									onClick={() => {
										onMonthChange(item)
									}}
								>
									{monthLabel(item)}
								</a>
								<span>План: {currency(monthlyPlans[index])}</span>
								<strong>Оплачено: {currency(monthlyTotals[index])}</strong>
							</div>
						))}
					</div>
				</>
			)}
		</section>
	)
}
