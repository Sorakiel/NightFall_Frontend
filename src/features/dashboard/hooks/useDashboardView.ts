import { useEffect, useState } from 'react'
import type { View } from '../model/types'
import { viewTitles } from '../model/types'

function currentView(): View {
	const view = window.location.hash.split('/')[1]
	return view && Object.hasOwn(viewTitles, view) ? (view as View) : 'overview'
}

export function useDashboardView() {
	const [view, setView] = useState<View>(currentView)

	useEffect(() => {
		const sync = () => setView(currentView())
		window.addEventListener('hashchange', sync)
		return () => window.removeEventListener('hashchange', sync)
	}, [])

	function navigate(next: View) {
		setView(next)
		window.location.hash =
			next === 'overview' ? 'dashboard' : `dashboard/${next}`
	}

	return { view, navigate }
}
