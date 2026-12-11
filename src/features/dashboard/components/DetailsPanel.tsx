import { currency, fullDate } from '../../../finance'

import type { DashboardModel } from '../model/selectors'
export function DetailsPanel({
	data,
	view,
}: {
	data: DashboardModel
	view: 'balance' | 'expense'
}) {
	const { current, total, paid, upcoming, categoryTotals } = data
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
										current.filter(
											(payment) =>
												(payment.category || 'Без категории') === category,
										).length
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
						{!current.length
							? 'За этот месяц платежей пока нет'
							: upcoming.length
								? 'Осталось оплатить'
								: 'Все платежи оплачены'}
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
		</section>
	)
}
