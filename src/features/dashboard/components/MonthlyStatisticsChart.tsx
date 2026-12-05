import { currency, monthLabel } from '../../../demoData'
import type { DashboardModel } from '../model/selectors'

export function MonthlyStatisticsChart({
	data,
	month,
	onMonthChange,
}: {
	data: DashboardModel
	month: string
	onMonthChange: (month: string) => void
}) {
	const { chartMonths, monthlyPlans, monthlyTotals } = data
	const maxPlan = Math.max(1, ...monthlyPlans)

	return (
		<section
			className='dash-card statistics-months'
			aria-labelledby='statistics-months-title'
		>
			<div className='card-heading'>
				<h2 id='statistics-months-title'>Расходы по месяцам</h2>
			</div>
			<div className='statistics-legend'>
				<span>Оплачено</span>
				<span>Осталось оплатить</span>
			</div>
			<div className='statistics-columns'>
				{chartMonths.map((item, index) => {
					const plan = monthlyPlans[index]
					const paid = monthlyTotals[index]
					const selected = item === month
					const label = `${monthLabel(item)}. Запланировано ${currency(plan)}, оплачено ${currency(paid)}`
					return (
						<button
							type='button'
							key={item}
							className='statistics-column'
							aria-pressed={selected}
							aria-label={label}
							title={label}
							onClick={() => onMonthChange(item)}
						>
							<span className='statistics-column-plot' aria-hidden='true'>
								<span
									className='statistics-column-plan'
									style={{ height: `${(plan / maxPlan) * 100}%` }}
								>
									<span
										style={{ height: `${plan ? (paid / plan) * 100 : 0}%` }}
									/>
								</span>
							</span>
							<span className='statistics-column-label'>
								{monthLabel(item, true).replace('.', '')}
							</span>
						</button>
					)
				})}
			</div>
		</section>
	)
}
