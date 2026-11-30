import { currency } from '../../../demoData'
export function BudgetGauge({
	paid,
	total,
	percent,
	arcGap,
}: {
	paid: number
	total: number
	percent: number
	arcGap: number
}) {
	return (
		<svg
			viewBox='0 0 320 180'
			role='img'
			aria-label={`Оплачено ${percent}%: ${currency(paid)} из ${currency(total)}`}
		>
			<defs>
				<filter
					id='expense-aura'
					filterUnits='userSpaceOnUse'
					x='-20'
					y='-30'
					width='360'
					height='240'
				>
					<feGaussianBlur stdDeviation='9' />
				</filter>
				<linearGradient
					id='expense-gradient'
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
					id='expense-remainder'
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
			<path
				className='expense-track'
				d='M30 154a130 130 0 0 1 260 0'
				pathLength='100'
				strokeDasharray={`${percent === 0 ? 100 : Math.max(0, 100 - percent - arcGap)} 100`}
				strokeDashoffset={percent === 0 ? 0 : -(percent + arcGap)}
				style={{ opacity: percent === 100 ? 0 : 1 }}
			/>
			<path
				className='expense-aura'
				d='M30 154a130 130 0 0 1 260 0'
				pathLength='100'
				strokeDasharray={`${percent === 100 ? 100 : Math.max(0, percent - arcGap)} 100`}
				style={{ opacity: percent === 0 ? 0 : undefined }}
				filter='url(#expense-aura)'
			/>
			<path
				className='expense-progress'
				d='M30 154a130 130 0 0 1 260 0'
				pathLength='100'
				strokeDasharray={`${percent === 100 ? 100 : Math.max(0, percent - arcGap)} 100`}
				style={{ opacity: percent === 0 ? 0 : 1 }}
			/>
		</svg>
	)
}
