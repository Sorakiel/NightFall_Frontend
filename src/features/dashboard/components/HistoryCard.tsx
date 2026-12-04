import { currency, monthLabel } from '../../../demoData'

import type { DashboardModel } from '../model/selectors'
import { OpenTile } from './OpenTile'
export function HistoryCard({
	data,
	month,
	onMonthChange,
}: {
	data: DashboardModel
	month: string
	onMonthChange: (month: string) => void
}) {
	const { paid, monthlyTotals, chartMax } = data
	return (
		<section
			className='dash-card history-card'
			aria-labelledby='history-heading'
		>
			<div className='card-heading'>
				<h2 id='history-heading'>Траты</h2>
				<OpenTile view='history' />
			</div>
			<div className='history-summary'>
				<strong>{currency(paid)}</strong>
				<span>{monthLabel(month)}</span>
			</div>
			<div className='expense-chart'>
				<div className='chart-plot'>
					<div className='monthly-bars'>
						{data.chartMonths.map((item, index) => (
							<button
								key={item}
								className={`monthly-bar ${item === month ? 'selected' : ''}`}
								onClick={() => {
									onMonthChange(item)
								}}
								aria-label={`${monthLabel(item)}, оплачено ${currency(monthlyTotals[index])}`}
								aria-pressed={month === item}
							>
								<span className='bar-value'>
									{currency(monthlyTotals[index])}
								</span>
								<span
									className='bar-fill'
									style={{
										height: `${(monthlyTotals[index] / chartMax) * 100}%`,
									}}
								>
									<span className='bar-amount'>
										{monthlyTotals[index].toLocaleString('ru-RU')}
									</span>
								</span>
								<span className='bar-label'>
									{monthLabel(item, true).replace('.', '')}
								</span>
							</button>
						))}
					</div>
				</div>
			</div>
		</section>
	)
}
