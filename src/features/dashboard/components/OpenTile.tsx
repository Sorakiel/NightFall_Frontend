import { paymentsHref } from '../../ledger/model'
import { Icon } from '../../../ui'
import type { View } from '../model/types'
import { viewTitles } from '../model/types'
export function OpenTile({ view }: { view: Exclude<View, 'overview'> }) {
	return (
		<a
			className='tile-open'
			href={view === 'transactions' ? paymentsHref : `#dashboard/${view}`}
			aria-label={`Открыть раздел «${viewTitles[view]}»`}
		>
			<Icon name='expand' size={17} />
		</a>
	)
}
