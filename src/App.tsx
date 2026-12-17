import { useEffect, useState } from 'react'
import { api, ApiError, errorMessage, type User } from './api'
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

function Status({
	error,
	retry,
	logout,
}: {
	error: string
	retry: () => void
	logout?: () => void
}) {
	return (
		<main className='session-state'>
			{error ? (
				<>
					<p role='alert'>{error}</p>
					<button className='ledger-button' onClick={retry}>
						Повторить загрузку
					</button>
					{logout && (
						<button className='ledger-button' onClick={logout}>
							Выйти
						</button>
					)}
				</>
			) : (
				<p role='status'>Загружаем NightFall…</p>
			)}
		</main>
	)
}

export default function App() {
	const [user, setUser] = useState<User | null>()
	const [error, setError] = useState('')
	const [attempt, setAttempt] = useState(0)

	function clearSession() {
		setUser(null)
		window.location.hash = ''
		try {
			sessionStorage.removeItem(noticeStorageKey)
		} catch {
			/* Хранилище недоступно */
		}
	}

	useEffect(() => {
		const controller = new AbortController()
		api<User>('/api/auth/me/', 'GET', undefined, controller.signal)
			.then((profile) => {
				if (!controller.signal.aborted) setUser(profile)
			})
			.catch((reason) => {
				if (controller.signal.aborted) return
				if (reason instanceof ApiError && reason.status === 401) setUser(null)
				else setError(errorMessage(reason))
			})
		window.addEventListener('nightfall:expired', clearSession)
		return () => {
			controller.abort()
			window.removeEventListener('nightfall:expired', clearSession)
		}
	}, [attempt])

	if (user === undefined)
		return (
			<Status
				error={error}
				retry={() => {
					setError('')
					setAttempt(attempt + 1)
				}}
			/>
		)
	if (!user)
		return (
			<AuthScreen
				onAuthenticated={(profile) => {
					window.location.hash = '#dashboard'
					setUser(profile)
				}}
			/>
		)
	return <Cabinet key={user.id} clearSession={clearSession} />
}

function Cabinet({ clearSession }: { clearSession: () => void }) {
	const [route, setRoute] = useState(window.location.hash)
	const [noticeDismissed, setNoticeDismissed] = useState(wasNoticeDismissed)
	const [theme, setTheme] = useState<Theme>('dark')
	const { ledger, mutate, pending, error, refresh } = useLedger()
	const [loggingOut, setLoggingOut] = useState(false)
	const [logoutError, setLogoutError] = useState('')

	useEffect(() => {
		const syncScreen = () => setRoute(window.location.hash)
		window.addEventListener('hashchange', syncScreen)
		return () => window.removeEventListener('hashchange', syncScreen)
	}, [])

	function updateNotice(dismissed: boolean) {
		setNoticeDismissed(dismissed)
		try {
			if (dismissed) sessionStorage.setItem(noticeStorageKey, '1')
			else sessionStorage.removeItem(noticeStorageKey)
		} catch {
			// Если хранилище недоступно, скрываем карточку до перезагрузки вкладки.
		}
	}

	async function onLogout() {
		if (loggingOut || pending) return
		setLoggingOut(true)
		setLogoutError('')
		try {
			await api('/api/auth/logout/', 'POST')
			clearSession()
		} catch (reason) {
			if (reason instanceof ApiError && reason.status === 401) clearSession()
			else setLogoutError(errorMessage(reason))
		} finally {
			setLoggingOut(false)
		}
	}

	if (!ledger)
		return (
			<Status
				error={logoutError || error}
				retry={() => {
					setLogoutError('')
					void refresh()
				}}
				logout={onLogout}
			/>
		)
	const warning = logoutError || error
	const notice = warning && (
		<div className='session-warning' role='alert'>
			{warning}
			<button
				className='ledger-button'
				onClick={() => {
					setLogoutError('')
					void refresh()
				}}
			>
				Обновить
			</button>
		</div>
	)

	const onDismissNotice = noticeDismissed ? undefined : () => updateNotice(true)
	const showPayments =
		route === paymentsHref || route.startsWith(`${paymentsHref}/`)
	return (
		<>
			{notice}
			{route === subscriptionsHref || showPayments ? (
				<LedgerScreen
					key={route}
					kind={showPayments ? 'payments' : 'subscriptions'}
					selectedId={route.split('/')[2]}
					ledger={ledger}
					mutate={mutate}
					pending={pending}
					theme={theme}
					setTheme={setTheme}
					onLogout={onLogout}
					onDismissNotice={onDismissNotice}
				/>
			) : (
				<Dashboard
					onLogout={onLogout}
					onDismissNotice={onDismissNotice}
					theme={theme}
					setTheme={setTheme}
					payments={ledger.payments}
				/>
			)}
		</>
	)
}
