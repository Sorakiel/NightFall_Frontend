import type { Payment } from '../../../finance'
export function ServiceMark({ payment }: { payment: Payment }) {
	return (
		<span className={`service-icon ${payment.brand}`} aria-hidden='true'>
			{payment.mark}
		</span>
	)
}
