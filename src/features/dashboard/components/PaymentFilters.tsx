import { useId, useRef } from 'react'
import { Icon } from '../../../ui'

const statuses = {
	all: 'Все платежи',
	paid: 'Оплачено',
	pending: 'Ожидает оплаты',
}

export type PaymentStatus = keyof typeof statuses

export function PaymentFilters({
	status,
	onChange,
}: {
	status: PaymentStatus
	onChange: (status: PaymentStatus) => void
}) {
	const id = useId()
	const dropdown = useRef<HTMLDivElement>(null)
	return (
		<div className='payment-filter'>
			<button
				className='tile-open filter-toggle'
				popoverTarget={id}
				aria-label={
					status === 'all'
						? 'Фильтры платежей'
						: `Фильтры платежей: ${statuses[status]}`
				}
				data-active={status !== 'all'}
			>
				<Icon name='filter' size={18} />
			</button>
			<div className='filter-dropdown' id={id} popover='auto' ref={dropdown}>
				<fieldset>
					<legend>Статус платежа</legend>
					{Object.entries(statuses).map(([value, label]) => (
						<label key={value}>
							<input
								type='radio'
								name={id}
								value={value}
								checked={status === value}
								onChange={() => {
									onChange(value as PaymentStatus)
									dropdown.current?.hidePopover()
								}}
							/>
							{label}
						</label>
					))}
				</fieldset>
			</div>
		</div>
	)
}
