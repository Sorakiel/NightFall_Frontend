import { monthLabel } from '../../../demoData'
import { Icon } from '../../../ui'
export function DashboardHeader({
	month,
	availableMonths,
	onMonthChange,
	onSearch,
}: {
	month: string
	availableMonths: string[]
	onMonthChange: (month: string) => void
	onSearch: () => void
}) {
	return (
		<header className='dash-header'>
			<label className='month-control'>
				<Icon name='grid' size={16} />
				<span className='sr-only'>Месяц обзора</span>
				<select
					value={month}
					onChange={(event) => {
						onMonthChange(event.target.value)
					}}
				>
					{availableMonths.map((item) => (
						<option value={item} key={item}>
							{monthLabel(item)}
						</option>
					))}
				</select>
				<span aria-hidden='true'>⌄</span>
			</label>
			<div className='dash-header-actions'>
				<button className='dashboard-search-button' onClick={onSearch}>
					<Icon name='search' size={16} /> Найти платёж
				</button>
			</div>
		</header>
	)
}
