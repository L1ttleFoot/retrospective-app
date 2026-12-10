import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const modal = style({
	background: themeVars.backgroundThird,
	borderRadius: 10,
	padding: 10,
	maxWidth: 210,
	boxShadow: '0 4px 16px 0 rgba(61, 72, 108, 0.16)',
});

export const row = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 12,
	minWidth: 140,
});

export const label = style({fontSize: 14, color: themeVars.color});
