import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../ui'
import type { EntryKind } from './model'
import { parseSubscription } from './parseSubscription'

export function AutofillPanel({
	kind,
	onClose,
	onApply,
}: {
	kind: EntryKind
	onClose: () => void
	onApply: (result: Awaited<ReturnType<typeof parseSubscription>>) => void
}) {
	const [text, setText] = useState('')
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const activeRequest = useRef<AbortController | null>(null)
	const popover = useRef<HTMLElement>(null)
	const input = useRef<HTMLTextAreaElement>(null)
	const isSubscription = kind === 'subscriptions'

	useEffect(() => {
		popover.current?.showPopover()
		input.current?.focus({ preventScroll: true })
	}, [])

	useEffect(() => () => activeRequest.current?.abort(), [])

	async function submit() {
		if (!text.trim() || activeRequest.current) return
		const controller = new AbortController()
		activeRequest.current = controller
		setPending(true)
		setError('')
		try {
			const result = await parseSubscription(text.trim(), controller.signal)
			if (!controller.signal.aborted) onApply(result)
		} catch (reason) {
			if (!controller.signal.aborted) {
				setError(
					reason instanceof TypeError
						? 'Не удалось связаться с NightFall. Попробуйте позже.'
						: (reason as Error).message,
				)
			}
		} finally {
			activeRequest.current = null
			if (!controller.signal.aborted) setPending(false)
		}
	}

	return (
		<section
			ref={popover}
			popover='auto'
			className='autofill-panel'
			id='entry-autofill'
			aria-label={
				isSubscription ? 'Автозаполнение подписки' : 'Автозаполнение платежа'
			}
			onToggle={(event) => {
				if (event.newState === 'closed') onClose()
			}}
		>
			<form
				className='autofill-composer'
				onSubmit={(event) => {
					event.preventDefault()
					void submit()
				}}
			>
				<label className='sr-only' htmlFor='autofill-text'>
					{isSubscription ? 'Описание подписки' : 'Описание платежа'}
				</label>
				<textarea
					id='autofill-text'
					ref={input}
					maxLength={1000}
					rows={2}
					value={text}
					placeholder={
						isSubscription
							? 'Например, Spotify за 300 ₽ раз в полгода'
							: 'Например, платёж за интернет 650 ₽ 15 декабря'
					}
					onChange={(event) => setText(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
							event.preventDefault()
							void submit()
						}
					}}
				/>
				<div className='autofill-actions'>
					<span className='autofill-mark'>
						<Icon name='spark' size={19} />
					</span>
					{pending && (
						<span className='autofill-progress' role='status'>
							Заполняем поля…
						</span>
					)}
					<button
						type='button'
						className='ledger-button autofill-close'
						aria-label='Закрыть автозаполнение'
						onClick={() => popover.current?.hidePopover()}
					>
						<Icon name='close' size={17} />
					</button>
					<button
						className='ledger-button ledger-primary autofill-send'
						aria-label='Заполнить поля'
						title='Заполнить поля'
						disabled={pending || !text.trim()}
					>
						<Icon name='arrow-up' size={18} />
					</button>
				</div>
			</form>
			{error && (
				<p className='ledger-error' role='alert'>
					{error}
				</p>
			)}
		</section>
	)
}
