import { currency, fullDate } from '../../finance'
import type { Payment } from '../../finance'
import { Icon } from '../../ui'
import { LedgerRowActions } from './LedgerRowActions'
import { Modal } from './Modal'
import { periodLabel } from './model'
import type { Subscription } from './model'

export function SubscriptionDetails({
	pending,
	serverError,
	subscription,
	payments,
	onClose,
	onEdit,
	onDelete,
	onMarkPaid,
}: {
	pending: boolean
	serverError: string
	subscription: Subscription
	payments: Payment[]
	onClose: () => void
	onEdit: (payment: Payment) => void
	onDelete: (payment: Payment) => void
	onMarkPaid: (payment: Payment) => void
}) {
	const history = payments
		.filter(
			(payment) => payment.subscriptionId === subscription.id && payment.paid,
		)
		.sort((a, b) => b.date.localeCompare(a.date))
	const unpaid = payments
		.filter(
			(payment) => payment.subscriptionId === subscription.id && !payment.paid,
		)
		.sort((a, b) => a.date.localeCompare(b.date))

	const recent = history.slice(0, 6).reverse()
	const largest = Math.max(1, ...recent.map(({ amount }) => amount))
	const total = history.reduce((sum, { amount }) => sum + amount, 0)

	return (
		<Modal
			pending={pending}
			serverError={serverError}
			titleId='subscription-details-title'
			className='ledger-history-modal'
			onClose={onClose}
		>
			<div className='ledger-modal-heading ledger-history-heading'>
				<Icon name='subscriptions' size={23} />
				<div>
					<h2 id='subscription-details-title'>{subscription.name}</h2>
					<p className='ledger-history-summary'>
						{currency(subscription.amount)} · {periodLabel(subscription.period)}
					</p>
				</div>
				<button
					type='button'
					className='ledger-button ledger-icon-button'
					onClick={onClose}
					aria-label='Закрыть'
					title='Закрыть'
				>
					<Icon name='close' size={17} />
				</button>
			</div>
			{history.length > 0 && (
				<div className='ledger-history-overview'>
					<div className='ledger-history-total'>
						<span>Всего оплачено</span>
						<strong>{currency(total)}</strong>
					</div>
					<div
						className='ledger-history-chart'
						role='img'
						aria-label={`Последние списания: ${recent.map((payment) => `${fullDate(payment.date)} — ${currency(payment.amount)}`).join(', ')}`}
					>
						{recent.map((payment, index) => (
							<div
								className='ledger-history-bar'
								data-latest={index === recent.length - 1}
								key={payment.id}
								title={`${fullDate(payment.date)} · ${currency(payment.amount)}`}
							>
								<div>
									<span
										style={{ height: `${(payment.amount / largest) * 100}%` }}
									/>
								</div>
								<small>
									{payment.date
										? payment.date.slice(5).split('-').reverse().join('.')
										: '—'}
								</small>
							</div>
						))}
					</div>
				</div>
			)}

			{unpaid.length > 0 && (
				<section aria-labelledby='subscription-pending-title'>
					<h3 id='subscription-pending-title'>К оплате</h3>
					<ul className='ledger-list'>
						{unpaid.map((payment) => (
							<li
								className='ledger-history-row ledger-pending-row'
								key={payment.id}
							>
								<span className='ledger-history-date'>
									{fullDate(payment.date)}
								</span>
								<strong className='ledger-amount'>
									{currency(payment.amount)}
								</strong>
								<div className='ledger-row-actions'>
									<button
										type='button'
										className='ledger-button ledger-mark-paid'
										onClick={() => onMarkPaid(payment)}
									>
										<Icon name='check' size={17} /> Оплатить
									</button>
									<LedgerRowActions
										name={fullDate(payment.date)}
										onEdit={() => onEdit(payment)}
										onDelete={() => onDelete(payment)}
									/>
								</div>
							</li>
						))}
					</ul>
				</section>
			)}

			<h3>Предыдущие списания</h3>
			{history.length === 0 ? (
				<div className='ledger-empty'>
					<Icon name='clock' size={26} />
					<p>У этой подписки пока нет оплаченных платежей</p>
				</div>
			) : (
				<ul className='ledger-list'>
					{history.map((payment) => {
						const date = fullDate(payment.date)
						return (
							<li className='ledger-history-row' key={payment.id}>
								<span className='ledger-history-date'>
									<Icon name='check' size={17} />
									{date}
								</span>
								<strong className='ledger-amount'>
									{currency(payment.amount)}
								</strong>
								<div className='ledger-row-actions'>
									<LedgerRowActions
										name={date}
										onEdit={() => onEdit(payment)}
										onDelete={() => onDelete(payment)}
									/>
								</div>
							</li>
						)
					})}
				</ul>
			)}
		</Modal>
	)
}
