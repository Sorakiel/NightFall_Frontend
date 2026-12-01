import { currency, monthLabel, months } from '../../../demoData'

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
				<h2 id='history-heading'>Расходы по месяцам</h2>
				<div className='card-actions'>
					<span className='period-chip'>6 месяцев</span>
					<OpenTile view='history' />
				</div>
			</div>
			<div className='history-summary'>
				<strong>{currency(paid)}</strong>
				<span>{monthLabel(month)}</span>
			</div>
			<div className='expense-chart'>
				<div className='chart-axis' aria-hidden='true'>
					{[1, 0.75, 0.5, 0.25, 0].map((factor) => (
						<span key={factor}>
							{((chartMax * factor) / 1000).toLocaleString('ru-RU')} тыс.
						</span>
					))}
				</div>
				<div className='chart-plot'>
					<div className='chart-gridlines' aria-hidden='true'>
						{[0, 1, 2, 3, 4].map((item) => (
							<i key={item} />
						))}
					</div>
					<div className='monthly-bars'>
						{months.map((item, index) => (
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
			<div className='chart-footnote'>
				<i /> Расходы <span>Выберите месяц на графике</span>
			</div>
		</section>
	)
}
