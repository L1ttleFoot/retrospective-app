import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const reactions = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: 10,
	background: themeVars.backgroundFourth,
	borderRadius: 10,
	zIndex: 1000,
	padding: 10,
	boxShadow: '0 4px 16px 0 rgba(61, 72, 108, 0.16)',
	maxWidth: 210,
	flexWrap: 'wrap',
});
