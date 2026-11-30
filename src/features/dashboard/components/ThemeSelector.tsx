import { Icon } from '../../../ui'
export function ThemeSelector({
	theme,
	onChange,
}: {
	theme: 'dark' | 'light'
	onChange: (theme: 'dark' | 'light') => void
}) {
	return (
		<div className='theme-selector' role='group' aria-label='Тема оформления'>
			<button
				type='button'
				aria-label='Тёмная тема'
				aria-pressed={theme === 'dark'}
				onClick={() => onChange('dark')}
			>
				<Icon name='moon' size={16} />
			</button>
			<button
				type='button'
				aria-label='Светлая тема'
				aria-pressed={theme === 'light'}
				onClick={() => onChange('light')}
			>
				<Icon name='sun' size={16} />
			</button>
		</div>
	)
}
