import { currency, fullDate, monthLabel, type Payment } from '../../../demoData'
import { Icon } from '../../../ui'
import type { DashboardModel } from '../model/selectors'
import { createStatistics } from '../model/statistics'
import { MonthlyStatisticsChart } from './MonthlyStatisticsChart'

export function StatisticsScreen({
	data,
	month,
	payments,
	onMonthChange,
}: {
	data: DashboardModel
	month: string
	payments: Payment[]
	onMonthChange: (month: string) => void
}) {
	const { paid, total, percent, current } = data
	const { categories, paidCount, attention } = createStatistics(data, payments)
	const metrics = [
		{
			label: 'Оплачено',
			amount: paid,
			detail: `${paidCount} из ${current.length} записей`,
		},
		{ label: 'Запланировано', amount: total },
		{
			label: 'Осталось оплатить',
			amount: total - paid,
			detail: total ? `${percent}% от плана оплачено` : undefined,
		},
	]

	return (
		<div className='statistics'>
			<dl
				className='statistics-metrics'
				aria-label={`Сводка за месяц. ${monthLabel(month)}`}
			>
				{metrics.map(({ label, amount, detail }) => (
					<div key={label} className='dash-card'>
						<dt>{label}</dt>
						<dd>{currency(amount)}</dd>
						{detail && <dd className='statistics-metric-detail'>{detail}</dd>}
					</div>
				))}
			</dl>
			<div className='statistics-breakdown'>
				<MonthlyStatisticsChart
					data={data}
					month={month}
					onMonthChange={onMonthChange}
				/>
				<section
					className='dash-card'
					aria-labelledby='statistics-categories-title'
				>
					<div className='card-heading'>
						<h2 id='statistics-categories-title'>Расходы по категориям</h2>
					</div>
					{categories.length ? (
						<ul className='statistics-categories'>
							{categories.map(([category, amount]) => {
								const share = paid ? Math.round((amount / paid) * 100) : 0
								return (
									<li key={category}>
										<div className='statistics-category-heading'>
											<span>{category}</span>
											<strong>{currency(amount)}</strong>
										</div>
										<div className='statistics-category-share'>
											<div aria-hidden='true'>
												<span style={{ width: `${share}%` }} />
											</div>
											<span aria-label={`${share}% от оплаченных расходов`}>
												{share}%
											</span>
										</div>
									</li>
								)
							})}
						</ul>
					) : (
						<p className='statistics-note'>
							За этот месяц пока нет оплаченных расходов.
						</p>
					)}
				</section>
			</div>
			<section
				className='dash-card'
				aria-labelledby='statistics-attention-title'
			>
				<div className='card-heading'>
					<h2 id='statistics-attention-title'>Требуют внимания</h2>
				</div>
				<p className='statistics-note'>
					Просроченные списания и ручные платежи на ближайшие 7 дней
				</p>
				{attention.length ? (
					<ul className='statistics-attention'>
						{attention.map(({ payment, overdue }) => (
							<li key={payment.id} data-overdue={overdue || undefined}>
								<Icon name='clock' size={18} />
								<div>
									<strong>{payment.name}</strong>
									<span>
										{overdue ? 'Просрочено' : 'Ручная оплата'} ·{' '}
										{fullDate(payment.date)}
									</span>
								</div>
								<strong>{currency(payment.amount)}</strong>
							</li>
						))}
					</ul>
				) : (
					<p className='statistics-note'>
						<Icon name='check' size={16} /> Всё в порядке
					</p>
				)}
			</section>
		</div>
	)
}
