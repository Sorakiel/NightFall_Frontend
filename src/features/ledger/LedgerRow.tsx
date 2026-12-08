import type { Ref } from 'react'
import { currency, fullDate } from '../../demoData'
import type { Payment } from '../../demoData'
import { Icon } from '../../ui'
import { LedgerRowActions } from './LedgerRowActions'
import { periodLabel } from './model'
import type { LedgerEntry, Subscription } from './model'

export function LedgerRow({
	entry,
	selected,
	rowRef,
	onDetails,
	onMarkPaid,
	onEdit,
	onDelete,
}: {
	entry: LedgerEntry
	selected: boolean
	rowRef?: Ref<HTMLLIElement>
	onDetails: (subscription: Subscription) => void
	onMarkPaid: (payment: Payment) => void
	onEdit: (entry: LedgerEntry) => void
	onDelete: (entry: LedgerEntry) => void
}) {
	return (
		<li
			className={selected ? 'ledger-row ledger-highlight' : 'ledger-row'}
			ref={rowRef}
		>
			<span
				className='ledger-emblem'
				data-payment-status={
					'paid' in entry ? (entry.paid ? 'paid' : 'pending') : undefined
				}
			>
				<Icon
					name={
						'period' in entry ? 'subscriptions' : entry.paid ? 'check' : 'clock'
					}
					size={18}
				/>
			</span>
			<div className='ledger-name'>
				<strong>{entry.name}</strong>
				<small>{entry.category || 'Без категории'}</small>
			</div>
			<div className='ledger-schedule'>
				<span>
					{'period' in entry
						? periodLabel(entry.period)
						: entry.paid
							? 'Оплачено'
							: 'Ожидает оплаты'}
				</span>
				<small>{fullDate(entry.date)}</small>
			</div>
			<strong className='ledger-amount'>{currency(entry.amount)}</strong>
			<div className='ledger-row-actions'>
				{'paid' in entry && !entry.paid && (
					<button
						type='button'
						className='ledger-button ledger-mark-paid'
						onClick={() => onMarkPaid(entry)}
						aria-label={`Оплатить: ${entry.name}`}
						title='Отметить платёж оплаченным'
					>
						<Icon name='check' size={17} />
						<span className='ledger-action-label'>Оплатить</span>
					</button>
				)}
				{'period' in entry && (
					<button
						className='ledger-button ledger-open-details'
						onClick={() => onDetails(entry)}
						aria-label={`Детали: ${entry.name}`}
						title='Детали'
					>
						<Icon name='expand' size={17} />
						<span className='ledger-action-label'>Детали</span>
					</button>
				)}
				<LedgerRowActions
					name={entry.name}
					onEdit={() => onEdit(entry)}
					onDelete={() => onDelete(entry)}
				/>
			</div>
		</li>
	)
}
