import { useId } from 'react'
import { currency } from '../../../demoData'

function ringSegment(start: number, end: number) {
	const outer = 145.5
	const inner = 114.5
	const corner = Math.min(5, ((end - start) * inner) / 4)
	const point = (radius: number, angle: number) =>
		`${160 - radius * Math.cos(angle)} ${154 - radius * Math.sin(angle)}`
	const outerStart = start + corner / outer
	const outerEnd = end - corner / outer
	const innerStart = start + corner / inner
	const innerEnd = end - corner / inner

	// Короткие кривые на стыках скругляют углы, не превращая торцы в полукруги.
	return `M ${point(outer, outerStart)}
		A ${outer} ${outer} 0 0 1 ${point(outer, outerEnd)}
		Q ${point(outer, end)} ${point(outer - corner, end)}
		L ${point(inner + corner, end)}
		Q ${point(inner, end)} ${point(inner, innerEnd)}
		A ${inner} ${inner} 0 0 0 ${point(inner, innerStart)}
		Q ${point(inner, start)} ${point(inner + corner, start)}
		L ${point(outer - corner, start)}
		Q ${point(outer, start)} ${point(outer, outerStart)} Z`
}

export function BudgetGauge({
	paid,
	total,
	percent,
}: {
	paid: number
	total: number
	percent: number
}) {
	const id = useId()
	const angle = (Math.PI * percent) / 100
	const gap = Math.min(0.012, angle / 2, (Math.PI - angle) / 2)
	const progress = percent > 0 ? ringSegment(0, angle - gap) : undefined
	const remainder =
		percent < 100 ? ringSegment(angle + gap, Math.PI) : undefined

	return (
		<svg
			viewBox='0 0 320 180'
			role='img'
			aria-label={`Оплачено ${percent}%: ${currency(paid)} из ${currency(total)}`}
		>
			<defs>
				<filter id={`${id}-aura`} x='-25%' y='-40%' width='150%' height='180%'>
					<feGaussianBlur stdDeviation='9' />
				</filter>
				<linearGradient
					id={`${id}-progress`}
					gradientUnits='userSpaceOnUse'
					x1='160'
					y1='24'
					x2='160'
					y2='154'
				>
					<stop stopColor='var(--accent)' />
					<stop offset='.65' stopColor='var(--accent)' />
					<stop offset='1' stopColor='var(--gauge-progress-tail)' />
				</linearGradient>
				<linearGradient
					id={`${id}-remainder`}
					gradientUnits='userSpaceOnUse'
					x1='160'
					y1='24'
					x2='160'
					y2='154'
				>
					<stop stopColor='var(--gauge-remainder-start)' />
					<stop offset='.6' stopColor='var(--gauge-remainder-middle)' />
					<stop offset='1' stopColor='var(--gauge-remainder-tail)' />
				</linearGradient>
			</defs>
			{remainder && (
				<>
					<path
						className='expense-aura expense-remainder-aura'
						d={remainder}
						fill={`url(#${id}-remainder)`}
						filter={`url(#${id}-aura)`}
					/>
					<path
						className='expense-track'
						d={remainder}
						fill={`url(#${id}-remainder)`}
					/>
				</>
			)}
			{progress && (
				<>
					<path
						className='expense-aura'
						d={progress}
						fill='var(--accent)'
						filter={`url(#${id}-aura)`}
					/>
					<path
						className='expense-progress'
						d={progress}
						fill={`url(#${id}-progress)`}
					/>
				</>
			)}
		</svg>
	)
}
