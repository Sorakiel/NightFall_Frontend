import { useEffect, useState } from 'react'
import Dashboard from './Dashboard'
import AuthScreen from './features/auth/AuthScreen'
import type { Theme } from './features/dashboard/model/types'
import { LedgerScreen } from './features/ledger/LedgerScreen'
import { paymentsHref, subscriptionsHref } from './features/ledger/model'
import { useLedger } from './features/ledger/useLedger'

const noticeStorageKey = 'nightfall-sidebar-notice-dismissed'

function wasNoticeDismissed() {
	try {
		return sessionStorage.getItem(noticeStorageKey) === '1'
	} catch {
		return false
	}
}

export default function App() {
	const [route, setRoute] = useState(window.location.hash)
	const [noticeDismissed, setNoticeDismissed] = useState(wasNoticeDismissed)
	const [theme, setTheme] = useState<Theme>('dark')
	const { ledger, save, storageError } = useLedger()

	useEffect(() => {
		const syncScreen = () => setRoute(window.location.hash)
		window.addEventListener('hashchange', syncScreen)
		return () => window.removeEventListener('hashchange', syncScreen)
	}, [])

	function navigate(hash: string) {
		setRoute(hash)
		window.location.hash = hash
	}

	function updateNotice(dismissed: boolean) {
		setNoticeDismissed(dismissed)
		try {
			if (dismissed) sessionStorage.setItem(noticeStorageKey, '1')
			else sessionStorage.removeItem(noticeStorageKey)
		} catch {
			// Если хранилище недоступно, скрываем карточку до перезагрузки вкладки.
		}
	}

	function onLogout() {
		updateNotice(false)
		navigate('')
	}

	const onDismissNotice = noticeDismissed ? undefined : () => updateNotice(true)
	const showPayments =
		route === paymentsHref || route.startsWith(`${paymentsHref}/`)
	if (route === subscriptionsHref || showPayments) {
		return (
			<LedgerScreen
				key={route}
				kind={showPayments ? 'payments' : 'subscriptions'}
				selectedId={route.split('/')[2]}
				ledger={ledger}
				save={save}
				storageError={storageError}
				theme={theme}
				setTheme={setTheme}
				onLogout={onLogout}
				onDismissNotice={onDismissNotice}
			/>
		)
	}
	if (route === '#dashboard' || route.startsWith('#dashboard/')) {
		return (
			<Dashboard
				onLogout={onLogout}
				onDismissNotice={onDismissNotice}
				theme={theme}
				setTheme={setTheme}
				payments={ledger.payments}
			/>
		)
	}
	return <AuthScreen onAuthenticated={() => navigate('#dashboard')} />
}
