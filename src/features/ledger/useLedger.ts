import { useEffect, useRef, useState } from 'react'
import { api, ApiError, errorMessage, type MutationMethod } from '../../api'
import type { Ledger, Subscription } from './model'
import type { Payment } from '../../finance'

type ServerEntry<T> = Omit<
	T,
	'date' | 'scheduledThrough' | 'subscriptionId'
> & { date: string | null }
type ServerLedger = {
	subscriptions: (ServerEntry<Subscription> & {
		scheduledThrough: string | null
	})[]
	payments: (ServerEntry<Payment> & { subscriptionId: string | null })[]
}

async function loadLedger(signal?: AbortSignal): Promise<Ledger> {
	const data = await api<ServerLedger>('/api/ledger/', 'GET', undefined, signal)
	if (!Array.isArray(data.subscriptions) || !Array.isArray(data.payments))
		throw new ApiError(0, 'Сервер вернул некорректный список записей.')
	return {
		subscriptions: data.subscriptions.map((item) => ({
			...item,
			date: item.date ?? '',
			scheduledThrough: item.scheduledThrough ?? undefined,
		})),
		payments: data.payments.map((item) => ({
			...item,
			date: item.date ?? '',
			subscriptionId: item.subscriptionId ?? undefined,
		})),
	}
}

export type Mutation = (
	path: string,
	method: MutationMethod,
	data?: unknown,
) => Promise<void>

export function useLedger() {
	const [ledger, setLedger] = useState<Ledger>()
	const [error, setError] = useState('')
	const [pending, setPending] = useState(false)
	const writing = useRef(false)
	const read = useRef<AbortController | null>(null)

	function refresh() {
		if (writing.current) return
		read.current?.abort()
		const controller = new AbortController()
		read.current = controller
		void loadLedger(controller.signal)
			.then((result) => {
				if (!controller.signal.aborted) {
					setLedger(result)
					setError('')
				}
			})
			.catch((reason) => {
				if (!controller.signal.aborted) setError(errorMessage(reason))
			})
	}
	useEffect(() => {
		refresh()
		window.addEventListener('focus', refresh)
		const timer = window.setInterval(refresh, 60_000)
		return () => {
			read.current?.abort()
			window.removeEventListener('focus', refresh)
			window.clearInterval(timer)
		}
	}, [])

	const mutate: Mutation = async (path, method, data) => {
		if (writing.current) throw new ApiError(0, 'Дождитесь сохранения.')
		writing.current = true
		read.current?.abort()
		setPending(true)
		try {
			await api(path, method, data)
			// Запись уже принята. Повторять можно только чтение.
			try {
				setLedger(await loadLedger())
				setError('')
			} catch {
				setLedger(undefined)
				setError('Изменения сохранены. Не удалось обновить список.')
			}
		} finally {
			writing.current = false
			setPending(false)
		}
	}
	return { ledger, error, refresh, mutate, pending }
}
