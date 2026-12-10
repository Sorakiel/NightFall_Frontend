import { api, ApiError } from '../../api'
import { units } from './model'
import type { Period } from './model'

type ParsedSubscription = {
	service: string | null
	amountRub: number | null
	nextChargeDate: string | null
	period: Period | null
	category: string | null
}

function isPeriod(value: unknown): value is Period {
	if (
		typeof value !== 'object' ||
		value === null ||
		!('count' in value) ||
		!('unit' in value)
	)
		return false
	return (
		typeof value.count === 'number' &&
		Number.isSafeInteger(value.count) &&
		value.count > 0 &&
		value.count <= 3650 &&
		typeof value.unit === 'string' &&
		Object.hasOwn(units, value.unit)
	)
}

export async function parseSubscription(
	text: string,
	signal: AbortSignal,
): Promise<ParsedSubscription> {
	const body = await api<ParsedSubscription>(
		'/api/subscriptions/parse',
		'POST',
		{ text },
		signal,
	)
	if (
		!['service', 'amountRub', 'nextChargeDate', 'period', 'category'].every(
			(key) => Object.hasOwn(body, key),
		)
	) {
		throw new ApiError(
			502,
			'NightFall вернул неполный ответ. Заполните поля вручную.',
		)
	}
	return {
		service: typeof body.service === 'string' ? body.service : null,
		amountRub:
			typeof body.amountRub === 'number' &&
			Number.isFinite(body.amountRub) &&
			body.amountRub >= 0
				? body.amountRub
				: null,
		nextChargeDate:
			typeof body.nextChargeDate === 'string' &&
			/^\d{4}-\d{2}-\d{2}$/.test(body.nextChargeDate)
				? body.nextChargeDate
				: null,
		period: isPeriod(body.period) ? body.period : null,
		category: typeof body.category === 'string' ? body.category : null,
	}
}
