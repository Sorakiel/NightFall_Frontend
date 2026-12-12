import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Payment } from '../../finance'
import { Icon } from '../../ui'
import { AutofillPanel } from './AutofillPanel'
import { Modal } from './Modal'
import { units } from './model'
import type { EntryFields, EntryKind, Period, Subscription } from './model'

const unitLabels: Record<Period['unit'], string> = {
	day: 'Дни',
	week: 'Недели',
	month: 'Месяцы',
	year: 'Годы',
}

export function EntryEditor({
	pending,
	serverError,
	kind,
	entry,
	categories,
	onClose,
	onSave,
}: {
	pending: boolean
	serverError: string
	kind: EntryKind
	entry?: Subscription | Payment
	categories: string[]
	onClose: () => void
	onSave: (fields: EntryFields) => void
}) {
	const [name, setName] = useState(entry?.name ?? '')
	const [price, setPrice] = useState(entry ? String(entry.amount) : '')
	const [date, setDate] = useState(entry?.date ?? '')
	const [category, setCategory] = useState(entry?.category ?? '')
	const [automatic, setAutomatic] = useState(entry?.automatic ?? false)
	const [paid, setPaid] = useState(
		entry && 'paid' in entry ? entry.paid : false,
	)
	const [period, setPeriod] = useState<Period>(
		entry && 'period' in entry ? entry.period : { count: 1, unit: 'month' },
	)
	const [text, setText] = useState('')
	const [autofill, setAutofill] = useState(false)
	const autofillToggle = useRef<HTMLButtonElement>(null)

	function closeAutofill() {
		setAutofill(false)
		autofillToggle.current?.focus()
	}
	const [error, setError] = useState('')
	const isSubscription = kind === 'subscriptions'
	const title = isSubscription
		? entry
			? 'Редактировать подписку'
			: 'Новая подписка'
		: entry
			? 'Редактировать платёж'
			: 'Новый платёж'

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (autofill || pending) return
		const normalizedPrice = price.trim().replace(',', '.')
		const amount = Number(normalizedPrice)
		if (
			!name.trim() ||
			!/^\d{1,10}(?:\.\d{1,2})?$/.test(normalizedPrice) ||
			amount <= 0
		) {
			setError(
				'Укажите название и цену больше нуля с точностью до двух знаков.',
			)
			return
		}
		if (
			isSubscription &&
			(!Number.isSafeInteger(period.count) ||
				period.count < 1 ||
				period.count > 3650)
		) {
			setError('Укажите периодичность целым числом от 1 до 3650.')
			return
		}
		onSave({
			name: name.trim(),
			amount,
			category: category.trim(),
			date,
			automatic,
			paid,
			period,
		})
	}

	return (
		<Modal
			pending={pending}
			serverError={serverError}
			titleId='entry-editor-title'
			onClose={onClose}
		>
			<div className='ledger-modal-heading'>
				<h2 id='entry-editor-title'>{title}</h2>
				<button type='button' className='ledger-button' onClick={onClose}>
					Закрыть
				</button>
			</div>
			<form className='ledger-form' onSubmit={submit}>
				{!entry && (
					<button
						className='ledger-button ledger-ai'
						type='button'
						ref={autofillToggle}
						aria-expanded={autofill}
						aria-controls={autofill ? 'entry-autofill' : undefined}
						onClick={() => (autofill ? closeAutofill() : setAutofill(true))}
					>
						<Icon name='spark' size={18} /> NightFall заполнит поля за вас
					</button>
				)}
				<fieldset
					className='ledger-editor-fields'
					disabled={autofill || pending}
				>
					<label className='ledger-field'>
						Название
						<input
							autoFocus
							required
							maxLength={120}
							value={name}
							onChange={(event) => setName(event.target.value)}
						/>
					</label>
					<div className='ledger-form-row'>
						<label className='ledger-field'>
							Цена, ₽
							<input
								required
								inputMode='decimal'
								placeholder='299,90'
								value={price}
								onChange={(event) => setPrice(event.target.value)}
							/>
						</label>
						<label className='ledger-field'>
							Дата списания <small>необязательно</small>
							<input
								type='date'
								min='0001-01-01'
								max='9999-12-31'
								value={date}
								onChange={(event) => setDate(event.target.value)}
							/>
						</label>
					</div>
					{isSubscription && (
						<fieldset className='ledger-period'>
							<legend>Периодичность</legend>
							<div className='ledger-form-row'>
								<label className='ledger-field'>
									Раз в
									<input
										type='number'
										required
										min={1}
										max={3650}
										step={1}
										value={period.count || ''}
										onChange={(event) =>
											setPeriod({
												...period,
												count: Number(event.target.value),
											})
										}
									/>
								</label>
								<label className='ledger-field'>
									Единица периода
									<select
										value={period.unit}
										onChange={(event) =>
											setPeriod({
												...period,
												unit: event.target.value as Period['unit'],
											})
										}
									>
										{(Object.keys(units) as Period['unit'][]).map((unit) => (
											<option key={unit} value={unit}>
												{unitLabels[unit]}
											</option>
										))}
									</select>
								</label>
							</div>
						</fieldset>
					)}
					<label className='ledger-field'>
						Категория <small>необязательно</small>
						<input
							list='ledger-categories'
							maxLength={80}
							placeholder='Выберите или введите новую'
							value={category}
							onChange={(event) => setCategory(event.target.value)}
						/>
						<datalist id='ledger-categories'>
							{categories.map((item) => (
								<option key={item} value={item} />
							))}
						</datalist>
					</label>
					<label className='ledger-check'>
						<input
							type='checkbox'
							checked={automatic}
							onChange={(event) => setAutomatic(event.target.checked)}
						/>{' '}
						Автосписание
					</label>
					{!isSubscription && (
						<label className='ledger-check'>
							<input
								type='checkbox'
								checked={paid}
								onChange={(event) => setPaid(event.target.checked)}
							/>{' '}
							Оплачено
						</label>
					)}
					{error && (
						<p className='ledger-error' role='alert'>
							{error}
						</p>
					)}
				</fieldset>
				<div className='ledger-modal-actions'>
					<button type='button' className='ledger-button' onClick={onClose}>
						Отмена
					</button>
					<button
						className='ledger-button ledger-primary'
						disabled={autofill || pending}
					>
						Сохранить
					</button>
				</div>
			</form>
			{autofill && (
				<AutofillPanel
					text={text}
					setText={setText}
					onError={(message) => {
						setError(message)
						closeAutofill()
					}}
					kind={kind}
					onClose={closeAutofill}
					onApply={(result) => {
						setError('')
						setName(result.service?.slice(0, 120) ?? '')
						setPrice(result.amountRub === null ? '' : String(result.amountRub))
						setDate(result.nextChargeDate ?? '')
						setCategory(result.category?.slice(0, 80) ?? '')
						if (isSubscription)
							setPeriod(result.period ?? { count: 0, unit: 'month' })
						closeAutofill()
					}}
				/>
			)}
		</Modal>
	)
}
