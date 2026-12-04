import { useEffect, useEffectEvent, useState } from 'react'
import { initialLedger, migrateLedger } from './model'
import type { Ledger } from './model'
import { fillScheduledPayments } from './schedule'

const storageKey = 'nightfall-ledger-v2'
const legacyKey = 'nightfall-ledger-v1'

function readLedger(): Ledger {
	try {
		const current = localStorage.getItem(storageKey)
		const stored = JSON.parse(
			current ?? localStorage.getItem(legacyKey) ?? 'null',
		)
		if (
			Array.isArray(stored?.subscriptions) &&
			Array.isArray(stored?.payments)
		) {
			return current ? stored : migrateLedger(stored)
		}
	} catch {
		// В приватном режиме браузер может запретить доступ к хранилищу.
	}
	return initialLedger
}

export function useLedger() {
	const [ledger, setLedger] = useState(() =>
		fillScheduledPayments(readLedger()),
	)
	const [storageError, setStorageError] = useState(false)

	function store(next: Ledger) {
		try {
			localStorage.setItem(storageKey, JSON.stringify(next))
			setStorageError(false)
		} catch {
			setStorageError(true)
		}
		setLedger(next)
	}

	function save(next: Ledger) {
		store(fillScheduledPayments(next))
	}

	const refresh = useEffectEvent(() => {
		const next = fillScheduledPayments(ledger)
		if (next !== ledger) store(next)
	})

	const persistInitialSchedule = useEffectEvent(() => {
		try {
			localStorage.setItem(storageKey, JSON.stringify(ledger))
		} catch {
			// Ошибка записи отображается при сохранении изменений.
		}
	})

	useEffect(() => {
		persistInitialSchedule()
		const timer = window.setInterval(() => refresh(), 60_000)
		const onFocus = () => refresh()
		window.addEventListener('focus', onFocus)
		return () => {
			window.clearInterval(timer)
			window.removeEventListener('focus', onFocus)
		}
	}, [])

	return { ledger, save, storageError }
}
