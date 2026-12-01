import type { Payment } from '../../../demoData'
export function ServiceMark({ payment }: { payment: Payment }) {
	return (
		<span className={`service-icon ${payment.brand}`} aria-hidden='true'>
			{payment.mark}
		</span>
	)
}
