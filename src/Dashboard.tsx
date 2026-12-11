import { useEffect, useRef, useState } from 'react'
import type { Payment } from './finance'
import { monthLabel, todayDate } from './finance'
import { DashboardHeader } from './features/dashboard/components/DashboardHeader'
import { DetailsPanel } from './features/dashboard/components/DetailsPanel'
import { HistoryCard } from './features/dashboard/components/HistoryCard'
import InsightsCarousel from './features/dashboard/components/InsightsCarousel'
import { MonthlyBudgetCard } from './features/dashboard/components/MonthlyBudgetCard'
import { PaymentSearch } from './features/dashboard/components/PaymentSearch'
import { OverviewCard } from './features/dashboard/components/OverviewCard'
import { Sidebar } from './features/dashboard/components/Sidebar'
import { StatisticsScreen } from './features/dashboard/components/StatisticsScreen'
import { TransactionsCard } from './features/dashboard/components/TransactionsCard'
import { useDashboardView } from './features/dashboard/hooks/useDashboardView'
import { createInsights } from './features/dashboard/model/insights'
import {
	createDashboardModel,
	monthsEndingAt,
} from './features/dashboard/model/selectors'
import type { Theme } from './features/dashboard/model/types'
import { paymentsHref } from './features/ledger/model'
import { viewTitles } from './features/dashboard/model/types'
import './features/dashboard/styles/index.css'
export default function Dashboard({
	onLogout,
	onDismissNotice,
	theme,
	setTheme,
	payments,
}: {
	onLogout: () => void
	onDismissNotice?: () => void
	theme: Theme
	setTheme: (theme: Theme) => void
	payments: Payment[]
}) {
	const { view, navigate } = useDashboardView()
	const currentMonth = todayDate().slice(0, 7)
	const [month, setMonth] = useState(currentMonth)
	const [searchOpen, setSearchOpen] = useState(false)
	const [selectedPayment, setSelectedPayment] = useState<string>()
	const heading = useRef<HTMLHeadingElement>(null)
	useEffect(() => {
		heading.current?.focus()
	}, [view])
	const data = createDashboardModel(month, payments)
	const availableMonths = [
		...new Set([
			...monthsEndingAt(currentMonth),
			...data.chartMonths,
			...payments
				.filter((payment) => payment.date)
				.map((payment) => payment.date.slice(0, 7)),
		]),
	].sort()
	function selectPayment(payment: Payment) {
		const paymentMonth = payment.date.slice(0, 7)
		if (!paymentMonth) {
			window.location.hash = `${paymentsHref}/${payment.id}`
			return
		}
		setMonth(paymentMonth)
		setSelectedPayment(payment.id)
		setSearchOpen(false)
		navigate('transactions')
	}

	return (
		<div className={`dashboard-shell view-${view}`} data-theme={theme}>
			<Sidebar
				theme={theme}
				setTheme={setTheme}
				view={view}
				onLogout={onLogout}
				onDismissNotice={onDismissNotice}
			/>
			<main className='dash-main' id='overview'>
				{view === 'overview' && (
					<h1 className='sr-only' ref={heading} tabIndex={-1}>
						{viewTitles[view]}
					</h1>
				)}
				<DashboardHeader
					availableMonths={availableMonths}
					month={month}
					onMonthChange={setMonth}
					onSearch={() => setSearchOpen(true)}
				/>
				{view !== 'overview' && (
					<div className='detail-heading'>
						<a href='#dashboard'>‹ Назад к обзору</a>
						<h1 ref={heading} tabIndex={-1}>
							{viewTitles[view]}
						</h1>
						<p>
							{monthLabel(month)}
							{view !== 'history' && ' · подробный просмотр'}
						</p>
					</div>
				)}
				{view === 'history' ? (
					<StatisticsScreen
						data={data}
						month={month}
						payments={payments}
						onMonthChange={setMonth}
					/>
				) : (
					<div className='dash-grid'>
						{view === 'overview' && (
							<InsightsCarousel key={month} slides={createInsights(data)} />
						)}
						{(view === 'overview' || view === 'balance') && (
							<OverviewCard data={data} month={month} />
						)}
						{(view === 'overview' || view === 'expense') && (
							<MonthlyBudgetCard data={data} />
						)}
						{view === 'overview' && (
							<HistoryCard data={data} month={month} onMonthChange={setMonth} />
						)}
						{(view === 'overview' || view === 'transactions') && (
							<TransactionsCard
								key={`${month}-${view}-${selectedPayment ?? ''}`}
								data={data}
								selectedPayment={selectedPayment}
							/>
						)}
					</div>
				)}
				{(view === 'balance' || view === 'expense') && (
					<DetailsPanel data={data} view={view} />
				)}
			</main>
			{searchOpen && (
				<PaymentSearch
					payments={payments}
					onClose={() => setSearchOpen(false)}
					onSelect={selectPayment}
				/>
			)}
		</div>
	)
}
