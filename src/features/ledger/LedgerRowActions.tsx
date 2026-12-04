import { Icon } from '../../ui'

export function LedgerRowActions({
	name,
	onEdit,
	onDelete,
}: {
	name: string
	onEdit: () => void
	onDelete: () => void
}) {
	return (
		<>
			<button
				type='button'
				className='ledger-button ledger-icon-button'
				onClick={onEdit}
				aria-label={`Изменить: ${name}`}
				title='Изменить'
			>
				<Icon name='pencil' size={17} />
			</button>
			<button
				type='button'
				className='ledger-button ledger-icon-button ledger-danger'
				onClick={onDelete}
				aria-label={`Удалить: ${name}`}
				title='Удалить'
			>
				<Icon name='trash' size={17} />
			</button>
		</>
	)
}
