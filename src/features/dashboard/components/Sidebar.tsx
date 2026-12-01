import { Brand, Icon } from '../../../ui'
import type { Theme, View } from '../model/types'
import { ThemeSelector } from './ThemeSelector'
export function Sidebar({
	theme,
	setTheme,
	view,
	onLogout,
}: {
	theme: Theme
	setTheme: (theme: Theme) => void
	view: View
	onLogout: () => void
}) {
	const todayLabel = new Intl.DateTimeFormat('ru-RU', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
	}).format(new Date())
	return (
		<aside className='dash-sidebar'>
			<Brand />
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
				<span className='nav-future'>
					<Icon name='subscriptions' /> Подписки <small>скоро</small>
				</span>
				<a
					href='#dashboard/transactions'
					aria-current={view === 'transactions' ? 'page' : undefined}
				>
					<Icon name='transfer' /> Платежи
				</a>
				<a
					href='#dashboard/history'
					aria-current={view === 'history' ? 'page' : undefined}
				>
					<Icon name='statistics' /> По месяцам
				</a>
			</nav>
			<div className='sidebar-note'>
				<Icon name='spark' size={22} />
				<div>
					<strong>Всё под контролем</strong>
					<p>Меньше забот о регулярном</p>
				</div>
			</div>
			<button className='logout-button' onClick={onLogout}>
				<Icon name='logout' size={18} /> Выйти
			</button>
			<span className='sidebar-copyright'>© 2026 NightFall</span>
		</aside>
	)
}
