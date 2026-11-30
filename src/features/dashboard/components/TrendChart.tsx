import type { PointerEvent } from 'react'
import { useId, useState } from 'react'
import { currency, monthLabel, months } from '../../../demoData'
import type { DashboardModel } from '../model/selectors'

export function TrendChart({
	data,
	month,
}: {
	data: DashboardModel
	month: string
}) {
	const { trendPath, trendPoints, monthIndex, monthlyPlans } = data
	const [hovered, setHovered] = useState<number | null>(null)
	const id = useId().replace(/:/g, '')
	const fillId = `${id}-fill`
	const glowId = `${id}-glow`
	const edgeId = `${id}-edge`
	const maskId = `${id}-mask`

	function inspectPoint(event: PointerEvent<SVGSVGElement>) {
		const matrix = event.currentTarget.getScreenCTM()
		if (!matrix) return
		// Переводим координаты указателя из пикселей окна в координаты SVG.
		const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
			matrix.inverse(),
		)
		const index = trendPoints.reduce(
			(nearest, candidate, candidateIndex) =>
				Math.abs(candidate.x - point.x) <
				Math.abs(trendPoints[nearest].x - point.x)
					? candidateIndex
					: nearest,
			0,
		)
		setHovered(index)
	}

	const active = hovered === null ? null : trendPoints[hovered]

	return (
		<div
			className='balance-trend'
			tabIndex={0}
			role='figure'
			aria-label='Динамика запланированных расходов за шесть месяцев. Стрелки влево и вправо показывают суммы.'
			onFocus={() => setHovered(monthIndex)}
			onBlur={() => setHovered(null)}
			onPointerLeave={() => setHovered(null)}
			onKeyDown={(event) => {
				if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
				event.preventDefault()
				setHovered((current) =>
					Math.max(
						0,
						Math.min(
							months.length - 1,
							(current ?? monthIndex) + (event.key === 'ArrowRight' ? 1 : -1),
						),
					),
				)
			}}
		>
			<svg
				viewBox='0 0 264 110'
				role='img'
				aria-label='График расходов'
				onPointerMove={inspectPoint}
			>
				<defs>
					<filter id={glowId} x='-20%' y='-40%' width='140%' height='180%'>
						<feGaussianBlur stdDeviation='2.5' />
					</filter>
					<linearGradient id={fillId} x1='0' y1='0' x2='0' y2='1'>
						<stop stopColor='var(--chart-fill)' stopOpacity='.42' />
						<stop
							offset='.55'
							stopColor='var(--chart-fill)'
							stopOpacity='.18'
						/>
						<stop offset='1' stopColor='var(--chart-fill)' stopOpacity='0' />
					</linearGradient>
					<linearGradient id={edgeId}>
						<stop stopColor='white' stopOpacity='0' />
						<stop offset='.025' stopColor='white' stopOpacity='.56' />
						<stop offset='.325' stopColor='white' stopOpacity='.56' />
						<stop offset='.35' stopColor='white' />
						<stop offset='.975' stopColor='white' />
						<stop offset='1' stopColor='white' stopOpacity='0' />
					</linearGradient>
					<mask id={maskId}>
						<rect width='264' height='110' fill={`url(#${edgeId})`} />
					</mask>
				</defs>
				<path
					className='trend-underlight'
					d={`${trendPath} L 252 108 L 12 108 Z`}
					fill={`url(#${fillId})`}
					mask={`url(#${maskId})`}
				/>
				<path
					className='trend-glow'
					d={trendPath}
					fill='none'
					stroke='var(--chart-line)'
					strokeWidth='5'
					opacity='var(--glow-opacity)'
					filter={`url(#${glowId})`}
				/>
				<path
					className='trend-line'
					d={trendPath}
					fill='none'
					stroke='var(--chart-line)'
					strokeWidth='2.2'
					strokeLinecap='round'
				/>
				{trendPoints.map((point, index) => (
					<circle
						key={months[index]}
						className={
							index === (hovered ?? monthIndex)
								? 'trend-point selected'
								: 'trend-point'
						}
						cx={point.x}
						cy={point.y}
						r={index === (hovered ?? monthIndex) ? 2.8 : 1.3}
					/>
				))}
				{active && hovered !== null && (
					<text
						className='trend-annotation'
						role='status'
						x={Math.max(42, Math.min(active.x, 222))}
						y={Math.max(14, active.y - 17)}
						textAnchor='middle'
					>
						{currency(monthlyPlans[hovered])}
					</text>
				)}
			</svg>
			<div aria-hidden='true'>
				{months.map((item) => (
					<span key={item} className={item === month ? 'selected' : ''}>
						{monthLabel(item, true).replace('.', '')}
					</span>
				))}
			</div>
		</div>
	)
}
