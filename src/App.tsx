import { useEffect, useState } from 'react'
import Dashboard from './Dashboard'
import AuthScreen from './features/auth/AuthScreen'

export default function App() {
	const [entered, setEntered] = useState(
		window.location.hash.startsWith('#dashboard'),
	)

	useEffect(() => {
		const syncScreen = () =>
			setEntered(window.location.hash.startsWith('#dashboard'))
		window.addEventListener('hashchange', syncScreen)
		return () => window.removeEventListener('hashchange', syncScreen)
	}, [])

	function enter() {
		setEntered(true)
		window.location.hash = 'dashboard'
	}

	function logout() {
		setEntered(false)
		window.location.hash = ''
	}

	return entered ? (
		<Dashboard onLogout={logout} />
	) : (
		<AuthScreen onAuthenticated={enter} />
	)
}
