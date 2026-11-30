import { currency } from '../../../demoData'

import type { DashboardModel } from '../model/selectors'
import { BudgetGauge } from './BudgetGauge'
import { OpenTile } from './OpenTile'
export function MonthlyBudgetCard({ data }: { data: DashboardModel }) {
	const { paid, total, percent, arcGap } = data
	return (
		<section
			className='dash-card expense-card'
			aria-labelledby='expense-heading'
		>
			<div className='card-heading'>
				<h2 id='expense-heading'>Расходы за месяц</h2>
				<OpenTile view='expense' />
			</div>
			<div className='gauge-total'>
				{currency(paid)}
				<span>из {currency(total)}</span>
			</div>
			<div className='expense-gauge'>
				<BudgetGauge
					paid={paid}
					total={total}
					percent={percent}
					arcGap={arcGap}
				/>
				<div className='expense-number'>
					<span>Оплачено</span>
					<strong>{percent}%</strong>
				</div>
			</div>
			<div className='expense-legend'>
				<span>
					<i /> Оплачено
				</span>
				<span>
					<i /> План месяца
				</span>
			</div>
		</section>
	)
}
