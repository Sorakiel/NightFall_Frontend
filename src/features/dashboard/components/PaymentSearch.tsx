import { useEffect, useRef, useState } from 'react'
import { currency, fullDate } from '../../../demoData'
import type { Payment } from '../../../demoData'
import { matchesPaymentSearch, normalizeSearch } from '../../../paymentSearch'
import { Icon } from '../../../ui'
import { ServiceMark } from './ServiceMark'

export function PaymentSearch({
	payments,
	onClose,
	onSelect,
}: {
	payments: Payment[]
	onClose: () => void
	onSelect: (payment: Payment) => void
}) {
	const dialog = useRef<HTMLDialogElement>(null)
	const [query, setQuery] = useState('')
	const search = normalizeSearch(query)
	const results = payments
		.filter((payment) => matchesPaymentSearch(payment, search))
		.sort((a, b) => b.date.localeCompare(a.date))

	useEffect(() => {
		const previousFocus = document.activeElement
		dialog.current?.showModal()
		return () => {
			if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
				previousFocus.focus()
		}
	}, [])

	return (
		<dialog
			ref={dialog}
			className='payment-search'
			aria-labelledby='payment-search-title'
			onClose={onClose}
			onKeyDown={(event) => {
				if (event.key !== 'Tab') return
				const controls =
					event.currentTarget.querySelectorAll<HTMLElement>('input, button')
				const first = controls[0]
				const last = controls[controls.length - 1]
				if (event.shiftKey && event.target === first) {
					event.preventDefault()
					last?.focus()
				} else if (!event.shiftKey && event.target === last) {
					event.preventDefault()
					first?.focus()
				}
			}}
			onClick={(event) => {
				if (event.target !== event.currentTarget) return
				const bounds = event.currentTarget.getBoundingClientRect()
				if (
					event.clientX < bounds.left ||
					event.clientX > bounds.right ||
					event.clientY < bounds.top ||
					event.clientY > bounds.bottom
				)
					event.currentTarget.close()
			}}
		>
			<h2 className='sr-only' id='payment-search-title'>
				Поиск платежей
			</h2>
			<div className='payment-search-input'>
				<Icon name='search' />
				<input
					autoFocus
					aria-label='Название, категория или дата платежа'
					placeholder='Название, категория или дата'
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === 'ArrowDown') {
							event.preventDefault()
							dialog.current
								?.querySelector<HTMLButtonElement>('.search-result')
								?.focus()
						}
					}}
				/>
				<button
					className='search-close'
					aria-label='Закрыть поиск'
					onClick={() => dialog.current?.close()}
				>
					Esc
				</button>
			</div>
			<div className='search-results' aria-label='Результаты поиска'>
				{results.map((payment) => (
					<button
						className='search-result'
						key={payment.id}
						onClick={() => onSelect(payment)}
					>
						<ServiceMark payment={payment} />
						<span>
							<strong>{payment.name}</strong>
							<small>
								{payment.category} · {fullDate(payment.date)}
							</small>
						</span>
						<strong>{currency(payment.amount)}</strong>
					</button>
				))}
				{results.length === 0 && (
					<p className='search-empty'>Платежи не найдены</p>
				)}
			</div>
		</dialog>
	)
}
