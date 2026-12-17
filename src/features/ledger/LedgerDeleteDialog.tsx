import { currency } from '../../finance'
import { Icon } from '../../ui'
import { Modal } from './Modal'
import type { LedgerEntry } from './model'

export function LedgerDeleteDialog({
	pending,
	serverError,
	entry,
	onClose,
	onConfirm,
}: {
	pending: boolean
	serverError: string
	entry: LedgerEntry
	onClose: () => void
	onConfirm: () => void
}) {
	return (
		<Modal
			pending={pending}
			serverError={serverError}
			titleId='delete-entry-title'
			onClose={onClose}
			className='ledger-delete-modal'
		>
			<div className='ledger-delete-heading'>
				<span className='ledger-emblem ledger-delete-icon'>
					<Icon name='trash' size={24} />
				</span>
				<div>
					<h2 id='delete-entry-title'>
						{'period' in entry ? 'Удалить подписку?' : 'Удалить платёж?'}
					</h2>
					<p className='ledger-delete-name'>
						{entry.name} · {currency(entry.amount)}
					</p>
				</div>
			</div>
			<div className='ledger-modal-actions'>
				<button autoFocus className='ledger-button' onClick={onClose}>
					Отмена
				</button>
				<button
					className='ledger-button ledger-danger-solid'
					onClick={onConfirm}
				>
					Удалить
				</button>
			</div>
		</Modal>
	)
}
