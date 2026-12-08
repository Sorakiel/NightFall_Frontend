import { demoServiceMarks, type Payment } from '../../demoData'
import type { Ledger, Subscription } from './model'

const dayMs = 86_400_000

export function todayDate(now = new Date()) {
	return [
		String(now.getFullYear()).padStart(4, '0'),
		String(now.getMonth() + 1).padStart(2, '0'),
		String(now.getDate()).padStart(2, '0'),
	].join('-')
}

function occurrence(anchor: Date, subscription: Subscription, index: number) {
	const { count, unit } = subscription.period
	const offset = index * count
	const date = new Date(anchor)
	if (unit === 'day' || unit === 'week') {
		date.setUTCDate(anchor.getUTCDate() + offset * (unit === 'week' ? 7 : 1))
	} else {
		date.setUTCMonth(
			anchor.getUTCMonth() + offset * (unit === 'year' ? 12 : 1),
			1,
		)
		const end = new Date(date)
		end.setUTCMonth(date.getUTCMonth() + 1, 0)
		// В коротком месяце используем последний день. В следующем возвращаемся к исходному числу.
		date.setUTCDate(Math.min(anchor.getUTCDate(), end.getUTCDate()))
	}
	return date.getUTCFullYear() <= 9999
		? date.toISOString().slice(0, 10)
		: undefined
}

function firstIndex(anchor: Date, date: string, subscription: Subscription) {
	const start = new Date(`${date}T00:00:00Z`)
	const { count, unit } = subscription.period
	if (unit === 'day' || unit === 'week') {
		return Math.max(
			0,
			Math.floor(
				(start.getTime() - anchor.getTime()) /
					dayMs /
					count /
					(unit === 'week' ? 7 : 1),
			),
		)
	}
	const months =
		(start.getUTCFullYear() - anchor.getUTCFullYear()) * 12 +
		start.getUTCMonth() -
		anchor.getUTCMonth()
	return Math.max(0, Math.floor(months / count / (unit === 'year' ? 12 : 1)))
}

export function fillScheduledPayments(
	ledger: Ledger,
	today = todayDate(),
): Ledger {
	let changed = false
	const payments = ledger.payments.map((payment) => {
		const paid =
			payment.paid ||
			(payment.automatic && Boolean(payment.date) && payment.date <= today)
		// В старых записях по расписанию сохранялась буква вместо значка подписки.
		const serviceMark =
			payment.brand === 'custom' && payment.subscriptionId
				? demoServiceMarks.get(payment.subscriptionId)
				: undefined
		if (!serviceMark && paid === payment.paid) return payment

		changed = true
		return { ...payment, ...serviceMark, paid }
	})
	const existing = new Set(
		payments.map(({ subscriptionId, date }) => `${subscriptionId}:${date}`),
	)

	const subscriptions = ledger.subscriptions.map((subscription) => {
		const { id, name, category, amount, automatic, scheduledThrough } =
			subscription
		if (
			!subscription.date ||
			(scheduledThrough && scheduledThrough > today) ||
			!Number.isSafeInteger(subscription.period.count) ||
			subscription.period.count < 1
		)
			return subscription

		const anchor = new Date(`${subscription.date}T00:00:00Z`)
		if (!Number.isFinite(anchor.getTime())) return subscription
		const from = scheduledThrough ?? today
		const start = firstIndex(anchor, from, subscription)
		let through = scheduledThrough
		const serviceMark = demoServiceMarks.get(id) ?? {
			brand: 'custom',
			mark: name[0].toUpperCase(),
		}

		// Храним только одно будущее списание, а пропущенные дни догоняем порциями.
		for (let index = start; index < start + 366; index++) {
			const date = occurrence(anchor, subscription, index)
			if (!date) break
			if (date < from || date === scheduledThrough) continue
			const key = `${id}:${date}`
			if (!existing.has(key)) {
				const payment: Payment = {
					id: `scheduled:${key}`,
					subscriptionId: id,
					date,
					name,
					category,
					amount,
					automatic,
					paid: automatic && date <= today,
					generated: true,
					...serviceMark,
				}
				payments.push(payment)
				existing.add(key)
			}
			through = date
			if (date > today) break
		}

		if (through === scheduledThrough) return subscription
		changed = true
		return { ...subscription, scheduledThrough: through }
	})

	return changed ? { subscriptions, payments } : ledger
}
