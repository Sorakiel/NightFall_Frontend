import { currency } from '../../../finance'
import { Icon } from '../../../ui'
import type { DashboardModel } from '../model/selectors'
import { OpenTile } from './OpenTile'
import { TrendChart } from './TrendChart'

const plural = new Intl.PluralRules('ru-RU')

function countLabel(count: number, one: string, few: string, many: string) {
	const form = plural.select(count)
	return count + ' ' + (form === 'one' ? one : form === 'few' ? few : many)
}

export function OverviewCard({
	data,
	month,
}: {
	data: DashboardModel
	month: string
}) {
	const { current, total, change, changePercent, categories } = data
	return (
		<section
			className='dash-card balance-card'
			aria-labelledby='balance-heading'
		>
			<div className='card-heading'>
				<h2 id='balance-heading'>Обзор расходов</h2>
				<OpenTile view='balance' />
			</div>
			<div className='balance-total'>
				{currency(total)}
				<span className='balance-change'>
					{change !== null
						? `${change >= 0 ? '+' : '−'}${changePercent}% к прошлому месяцу`
						: 'План месяца'}
				</span>
			</div>
			<div className='balance-tags'>
				<span>
					<Icon name='transfer' size={13} />
					{countLabel(current.length, 'платёж', 'платежа', 'платежей')}
				</span>
				<span>
					<Icon name='tag' size={13} />
					{countLabel(categories.length, 'категория', 'категории', 'категорий')}
				</span>
			</div>
			<TrendChart data={data} month={month} />
		</section>
	)
}
