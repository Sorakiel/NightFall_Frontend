import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

export function Modal({
	pending,
	serverError,
	titleId,
	className = '',
	onClose,
	children,
}: {
	pending: boolean
	serverError: string
	titleId: string
	className?: string
	onClose: () => void
	children: ReactNode
}) {
	const dialog = useRef<HTMLDialogElement>(null)

	useEffect(() => {
		const element = dialog.current
		const active = document.activeElement
		element?.showModal()
		return () => {
			element?.close()
			if (active instanceof HTMLElement && active.isConnected) active.focus()
		}
	}, [])

	return (
		<dialog
			ref={dialog}
			inert={pending}
			aria-busy={pending}
			className={`ledger-modal ${className}`}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault()
				onClose()
			}}
		>
			{serverError && (
				<p role='alert' className='ledger-error'>
					{serverError}
				</p>
			)}
			{children}
		</dialog>
	)
}
