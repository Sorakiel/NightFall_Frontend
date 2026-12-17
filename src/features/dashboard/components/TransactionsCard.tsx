import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { currency, fullDate } from '../../../finance'
import type { DashboardModel } from '../model/selectors'
import { OpenTile } from './OpenTile'
import { ServiceMark } from './ServiceMark'
import { PaymentFilters } from './PaymentFilters'
import type { PaymentStatus } from './PaymentFilters'

export function TransactionsCard({
	data,
	selectedPayment,
}: {
	data: DashboardModel
	selectedPayment?: string
}) {
	const { current } = data
	const [status, setStatus] = useState<PaymentStatus>('all')
	// При переходе из поиска нужная строка должна быть в таблице сразу.
	const [visibleCount, setVisibleCount] = useState(() =>
		Math.max(
			6,
			current.findIndex((payment) => payment.id === selectedPayment) + 1,
		),
	)
	const filtered = current.filter(
		(payment) =>
			status === 'all' || (status === 'paid' ? payment.paid : !payment.paid),
	)

	const scrollArea = useRef<HTMLDivElement>(null)
	const marker = useRef<HTMLDivElement>(null)
	const selectedRow = useRef<HTMLTableRowElement>(null)

	useLayoutEffect(() => {
		selectedRow.current?.scrollIntoView({ block: 'nearest' })
	}, [selectedPayment])

	// В высоком списке следующая порция может понадобиться ещё до прокрутки.
	useEffect(() => {
		if (!marker.current || visibleCount >= filtered.length) return
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setVisibleCount((count) => Math.min(count + 6, filtered.length))
				}
			},
			{ root: scrollArea.current },
		)
		observer.observe(marker.current)
		return () => observer.disconnect()
	}, [filtered.length, visibleCount])

	return (
		<section
			className='dash-card transactions-card'
			aria-labelledby='transactions-heading'
		>
			<div className='card-heading transactions-header'>
				<h2 id='transactions-heading'>Платежи</h2>
				<div className='card-actions'>
					<PaymentFilters
						status={status}
						onChange={(value) => {
							setStatus(value)
							setVisibleCount(6)
						}}
					/>
					<OpenTile view='transactions' />
				</div>
			</div>
			<div
				className='table-scroll'
				ref={scrollArea}
				tabIndex={0}
				role='region'
				aria-label='Список платежей'
			>
				<table>
					<colgroup>
						<col className='col-service' />
						<col className='col-category' />
						<col className='col-date' />
						<col className='col-amount' />
					</colgroup>
					<thead className='sr-only'>
						<tr>
							<th scope='col'>Название</th>
							<th scope='col'>Категория</th>
							<th scope='col'>Дата списания</th>
							<th scope='col'>Сумма</th>
						</tr>
					</thead>
					<tbody>
						{filtered.slice(0, visibleCount).map((payment) => (
							<tr
								key={payment.id}
								className={
									payment.id === selectedPayment
										? 'selected-payment'
										: undefined
								}
								ref={payment.id === selectedPayment ? selectedRow : undefined}
							>
								<td>
									<div className='table-service'>
										<ServiceMark payment={payment} />
										<strong>{payment.name}</strong>
									</div>
								</td>
								<td>
									<span className='category-tag'>{payment.category}</span>
								</td>
								<td>{fullDate(payment.date)}</td>
								<td className='table-amount'>
									<span
										className={`amount-status ${payment.paid ? 'paid' : 'pending'}`}
										role='img'
										aria-label={payment.paid ? 'Оплачено' : 'Ожидает оплаты'}
									/>
									{currency(payment.amount)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
				<div ref={marker} className='load-more-marker' aria-hidden='true' />
			</div>
			{filtered.length === 0 && (
				<div className='empty-payments'>
					<strong>
						{current.length
							? 'Платежи не найдены'
							: 'За этот месяц платежей пока нет'}
					</strong>
					{status !== 'all' && (
						<button className='reset-filters' onClick={() => setStatus('all')}>
							Сбросить фильтр
						</button>
					)}
				</div>
			)}
		</section>
	)
}
