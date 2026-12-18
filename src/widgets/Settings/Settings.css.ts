import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const modal = style({
	background: themeVars.backgroundFourth,
	borderRadius: 10,
	padding: 10,
	maxWidth: 210,
	boxShadow: themeVars.boxShadow,
});

export const row = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 12,
	minWidth: 140,
});

export const label = style({fontSize: 14, color: themeVars.color});
