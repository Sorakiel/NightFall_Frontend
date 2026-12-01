import { useRef, useState } from 'react'
import { months } from './demoData'
import { Sidebar } from './features/dashboard/components/Sidebar'
import { DashboardHeader } from './features/dashboard/components/DashboardHeader'
import { createDashboardModel } from './features/dashboard/model/selectors'
import type { Theme } from './features/dashboard/model/types'
import { OverviewCard } from './features/dashboard/components/OverviewCard'
import { MonthlyBudgetCard } from './features/dashboard/components/MonthlyBudgetCard'
import { HistoryCard } from './features/dashboard/components/HistoryCard'
import './features/dashboard/styles/index.css'
export default function Dashboard({ onLogout }: { onLogout: () => void }) {
	const [theme, setTheme] = useState<Theme>('dark')
	const [month, setMonth] = useState(months.at(-1)!)

	const heading = useRef<HTMLHeadingElement>(null)
	const data = createDashboardModel(month)
	return (
		<div className='dashboard-shell view-overview' data-theme={theme}>
			<Sidebar
				theme={theme}
				setTheme={setTheme}
				view='overview'
				onLogout={onLogout}
			/>
			<main className='dash-main' id='overview'>
				<DashboardHeader
					month={month}
					view='overview'
					heading={heading}
					onMonthChange={setMonth}
				/>
				<div className='dash-grid'>
					<OverviewCard data={data} month={month} />
					<MonthlyBudgetCard data={data} />
					<HistoryCard data={data} month={month} onMonthChange={setMonth} />
				</div>
			</main>
		</div>
	)
}
