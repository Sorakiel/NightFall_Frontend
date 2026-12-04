import { Icon } from '../../ui'
import type { LedgerFilter, SortOrder } from './model'
import { LedgerOptions } from './LedgerOptions'
import { paymentsHref, subscriptionsHref } from './model'

const paymentFilters = [
	['all', 'Все статусы'],
	['paid', 'Оплачено'],
	['pending', 'Не оплачено'],
] as const

const subscriptionFilters = [
	['all', 'Все способы оплаты'],
	['automatic', 'Автосписание'],
	['manual', 'Ручная оплата'],
] as const

export function LedgerToolbar({
	subscriptions,
	query,
	sortOrder,
	defaultOrder,
	filter,
	onQueryChange,
	onSortOrderChange,
	onFilterChange,
}: {
	subscriptions: boolean
	query: string
	sortOrder: SortOrder
	defaultOrder: SortOrder
	filter: LedgerFilter
	onQueryChange: (value: string) => void
	onSortOrderChange: (value: SortOrder) => void
	onFilterChange: (value: LedgerFilter) => void
}) {
	return (
		<div className='ledger-toolbar'>
			<nav className='ledger-tabs' aria-label='Подписки и платежи'>
				<a
					href={subscriptionsHref}
					aria-current={subscriptions ? 'page' : undefined}
				>
					Подписки
				</a>
				<a
					href={paymentsHref}
					aria-current={!subscriptions ? 'page' : undefined}
				>
					Платежи
				</a>
			</nav>
			<div className='ledger-list-controls'>
				<LedgerOptions
					label='Сортировка по дате'
					icon='sort'
					options={
						subscriptions
							? [
									['oldest', 'Сначала ранние даты'],
									['newest', 'Сначала поздние даты'],
								]
							: [
									['due', 'Сначала к оплате'],
									['newest', 'Сначала новые'],
									['oldest', 'Сначала старые'],
								]
					}
					value={sortOrder}
					onChange={onSortOrderChange}
					active={sortOrder !== defaultOrder}
				/>
				<LedgerOptions
					label={
						subscriptions ? 'Фильтр по способу оплаты' : 'Фильтр по статусу'
					}
					icon='filter'
					options={subscriptions ? subscriptionFilters : paymentFilters}
					value={filter}
					onChange={onFilterChange}
					active={filter !== 'all'}
				/>
			</div>
			<label className='ledger-search'>
				<Icon name='search' size={18} />
				<span className='sr-only'>
					{subscriptions ? 'Поиск подписок' : 'Поиск платежей'}
				</span>
				<input
					type='search'
					value={query}
					onChange={(event) => onQueryChange(event.target.value)}
					placeholder={subscriptions ? 'Найти подписку' : 'Найти платёж'}
				/>
			</label>
		</div>
	)
}
