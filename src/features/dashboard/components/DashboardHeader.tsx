import type { RefObject } from 'react'
import { monthLabel, months } from '../../../demoData'
import { Icon } from '../../../ui'
import type { View } from '../model/types'
import { viewTitles } from '../model/types'
export function DashboardHeader({
	month,
	view,
	heading,
	onMonthChange,
	onSearch,
}: {
	month: string
	view: View
	heading: RefObject<HTMLHeadingElement | null>
	onMonthChange: (month: string) => void
	onSearch: () => void
}) {
	return (
		<header className='dash-header'>
			<h1 className='sr-only' ref={heading} tabIndex={-1}>
				{viewTitles[view]}
			</h1>
			<label className='month-control'>
				<Icon name='grid' size={16} />
				<span className='sr-only'>Месяц обзора</span>
				<select
					value={month}
					onChange={(event) => {
						onMonthChange(event.target.value)
					}}
				>
					{months.map((item) => (
						<option value={item} key={item}>
							{monthLabel(item)}
						</option>
					))}
				</select>
				<span aria-hidden='true'>⌄</span>
			</label>
			<div className='dash-header-actions'>
				<span className='demo-chip'>Пример данных</span>
				<button className='dashboard-search-button' onClick={onSearch}>
					<Icon name='search' size={16} /> Найти платёж
				</button>
			</div>
		</header>
	)
}
