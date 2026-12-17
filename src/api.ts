export type User = { id: number; login: string; email: string; name: string }
export type MutationMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export class ApiError extends Error {
	status: number
	constructor(status: number, message: string) {
		super(message)
		this.status = status
	}
}

export function errorMessage(reason: unknown) {
	return reason instanceof ApiError
		? reason.message
		: 'Не удалось связаться с NightFall. Проверьте подключение.'
}

export async function api<T>(
	path: string,
	method: MutationMethod | 'GET' = 'GET',
	data?: unknown,
	signal?: AbortSignal,
): Promise<T> {
	const headers = new Headers()
	if (data !== undefined) headers.set('Content-Type', 'application/json')
	if (method !== 'GET') {
		const { csrfToken } = await api<{ csrfToken: string }>(
			'/api/auth/csrf/',
			'GET',
			undefined,
			signal,
		)
		if (typeof csrfToken !== 'string' || !csrfToken.trim())
			throw new ApiError(0, 'Не удалось получить CSRF-токен.')
		headers.set('X-CSRFToken', csrfToken)
	}
	const response = await fetch(path, {
		method,
		headers,
		signal,
		credentials: 'same-origin',
		cache: 'no-store',
		body: data === undefined ? undefined : JSON.stringify(data),
	})
	if (response.status === 204) return undefined as T
	const body = await response.json().catch(() => null)
	if (!response.ok) {
		if (response.status === 401 && !path.startsWith('/api/auth/'))
			window.dispatchEvent(new Event('nightfall:expired'))
		throw new ApiError(
			response.status,
			typeof body?.error?.message === 'string'
				? body.error.message
				: 'Запрос не выполнен. Попробуйте позже.',
		)
	}
	if (!body || typeof body !== 'object')
		throw new ApiError(response.status, 'Сервер вернул некорректный ответ.')
	return body
}
