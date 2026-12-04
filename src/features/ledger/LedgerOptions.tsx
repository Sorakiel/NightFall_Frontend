import { useId, useRef } from 'react'
import { Icon } from '../../ui'

export function LedgerOptions<Value extends string>({
	label,
	icon,
	options,
	value,
	onChange,
	active = false,
}: {
	label: string
	icon: 'sort' | 'filter'
	options: ReadonlyArray<readonly [Value, string]>
	value: Value
	onChange: (value: Value) => void
	active?: boolean
}) {
	const id = useId()
	const trigger = useRef<HTMLButtonElement>(null)
	const popup = useRef<HTMLDivElement>(null)
	const currentLabel = options.find(([key]) => key === value)?.[1]

	return (
		<>
			<button
				ref={trigger}
				type='button'
				className='ledger-button ledger-option-trigger'
				popoverTarget={id}
				aria-label={`${label}: ${currentLabel}`}
				title={`${label}: ${currentLabel}`}
				data-active={active}
				data-menu={icon}
			>
				<Icon name={icon} size={19} />
			</button>
			<div
				ref={popup}
				id={id}
				popover='auto'
				className='ledger-options'
				data-menu={icon}
				role='group'
				aria-label={label}
			>
				{options.map(([key, title]) => (
					<button
						key={key}
						type='button'
						className='ledger-option'
						aria-pressed={key === value}
						onClick={() => {
							onChange(key)
							popup.current?.hidePopover()
							trigger.current?.focus({ preventScroll: true })
						}}
					>
						<span>{title}</span>
						{key === value && <Icon name='check' size={16} />}
					</button>
				))}
			</div>
		</>
	)
}
