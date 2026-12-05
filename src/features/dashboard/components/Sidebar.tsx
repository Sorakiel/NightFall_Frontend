import { useRef } from 'react'
import { Brand, Icon } from '../../../ui'
import type { Theme, View } from '../model/types'
import { paymentsHref, subscriptionsHref } from '../../ledger/model'
import { ThemeSelector } from './ThemeSelector'
export function Sidebar({
	theme,
	setTheme,
	view,
	onLogout,
	onDismissNotice,
}: {
	theme: Theme
	setTheme: (theme: Theme) => void
	view: View | 'subscriptions' | 'ledger-payments'
	onLogout: () => void
	onDismissNotice?: () => void
}) {
	const logoutButton = useRef<HTMLButtonElement>(null)
	const inLedger = view === 'subscriptions' || view === 'ledger-payments'
	const todayLabel = new Intl.DateTimeFormat('ru-RU', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
	}).format(new Date())
	return (
		<aside className='dash-sidebar'>
			<Brand />
			<a
				className='mobile-ledger-link'
				href={inLedger ? '#dashboard' : subscriptionsHref}
			>
				<Icon name={inLedger ? 'grid' : 'subscriptions'} size={19} />
				<span className='sr-only'>
					{inLedger ? 'Обзор' : 'Подписки и платежи'}
				</span>
			</a>
			<div className='mobile-theme'>
				<ThemeSelector theme={theme} onChange={setTheme} />
			</div>
			<div className='sidebar-greeting'>
				<div className='profile-row'>
					<span className='profile-avatar'>
						<Icon name='user' size={19} />
					</span>
					<ThemeSelector theme={theme} onChange={setTheme} />
				</div>
				<span className='eyebrow'>{todayLabel.toUpperCase()}</span>
				<strong>
					С возвращением
					<br />в NightFall!
				</strong>
			</div>
			<nav className='dash-nav' aria-label='Основная навигация'>
				<a
					href='#dashboard'
					aria-current={view === 'overview' ? 'page' : undefined}
				>
					<Icon name='grid' /> Обзор
				</a>
				<a
					href={subscriptionsHref}
					aria-current={view === 'subscriptions' ? 'page' : undefined}
				>
					<Icon name='subscriptions' /> Подписки
				</a>
				<a
					href={paymentsHref}
					aria-current={view === 'ledger-payments' ? 'page' : undefined}
				>
					<Icon name='transfer' /> Платежи
				</a>
				<a
					href='#dashboard/history'
					aria-current={view === 'history' ? 'page' : undefined}
				>
					<Icon name='statistics' /> Статистика
				</a>
			</nav>
			{onDismissNotice && (
				<div className='sidebar-note'>
					<Icon name='spark' size={22} />
					<div>
						<strong>Всё под контролем</strong>
						<p>Меньше забот о регулярном</p>
					</div>
					<button
						type='button'
						className='sidebar-note-close'
						aria-label='Скрыть карточку «Всё под контролем»'
						onClick={() => {
							onDismissNotice()
							logoutButton.current?.focus({ preventScroll: true })
						}}
					>
						<Icon name='close' size={14} />
					</button>
				</div>
			)}
			<button className='logout-button' ref={logoutButton} onClick={onLogout}>
				<Icon name='logout' size={18} /> Выйти
			</button>
		</aside>
	)
}
