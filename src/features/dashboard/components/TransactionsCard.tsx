import { currency, fullDate } from '../../../demoData'
import { Icon } from '../../../ui'
import { usePaymentTable } from '../hooks/usePaymentTable'
import type { DashboardModel } from '../model/selectors'
import type { View } from '../model/types'
import { OpenTile } from './OpenTile'
import { ServiceMark } from './ServiceMark'
export function TransactionsCard({
	data,
	month,
	view,
	searchRequest,
}: {
	data: DashboardModel
	month: string
	view: View
	searchRequest: number
}) {
	const { current, categories } = data
	const {
		filtersOpen,
		setFiltersOpen,
		filterId,
		search,
		setSearch,
		status,
		setStatus,
		filtered,
		visibleCount,
		tableScroll,
		loadMoreMarker,
		searchInput,
		resetRows,
	} = usePaymentTable({ current, month, view, searchRequest })
	return (
		<section
			className='dash-card transactions-card'
			aria-labelledby='transactions-heading'
		>
			<div className='transactions-header'>
				<div>
					<h2 id='transactions-heading'>Платежи</h2>
					<p className='sr-only'>
						{current.length} платежей · {categories.length} категорий
					</p>
				</div>
				<div className='card-actions'>
					<button
						className='tile-open filter-toggle'
						aria-label='Фильтры платежей'
						aria-expanded={filtersOpen}
						aria-controls={filterId}
						onClick={() => setFiltersOpen((open) => !open)}
					>
						<Icon name='filter' size={18} />
					</button>
					<OpenTile view='transactions' />
				</div>
			</div>
			<div className='transaction-filters' id={filterId} hidden={!filtersOpen}>
				<label className='search-control'>
					<Icon name='search' size={16} />
					<span className='sr-only'>Поиск платежей</span>
					<input
						ref={searchInput}
						placeholder='Найти платёж'
						value={search}
						onChange={(event) => {
							setSearch(event.target.value)
							resetRows()
						}}
					/>
				</label>
				<label className='status-control'>
					<span className='sr-only'>Статус платежа</span>
					<select
						value={status}
						onChange={(event) => {
							setStatus(event.target.value)
							resetRows()
						}}
					>
						<option value='all'>Все статусы</option>
						<option value='paid'>Оплачено</option>
						<option value='pending'>Ожидает оплаты</option>
					</select>
					<span aria-hidden='true'>⌄</span>
				</label>
			</div>
			<div
				className='table-scroll'
				ref={tableScroll}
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
							<tr key={payment.id}>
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
				<div
					ref={loadMoreMarker}
					className='load-more-marker'
					aria-hidden='true'
				/>
			</div>
			{filtered.length === 0 && (
				<div className='empty-payments'>
					<Icon name='chart' size={26} />
					<strong>Платежи не найдены</strong>
					<p>Попробуйте другое название, категорию или статус.</p>
					<button
						className='reset-filters'
						onClick={() => {
							setSearch('')
							setStatus('all')
							resetRows()
						}}
					>
						Сбросить фильтры
					</button>
				</div>
			)}
		</section>
	)
}
