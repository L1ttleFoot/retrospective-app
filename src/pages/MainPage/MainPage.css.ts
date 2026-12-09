import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const wrapper = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'flex-start',
	height: '100%',
	padding: '20px',
	gap: '10px',
	background: themeVars.backgroundPrimary,
	color: themeVars.color,
});

export const main = style({
	height: '100%',
	width: '100%',
	display: 'flex',
	gap: '10px',
	borderRadius: '10px',
	minHeight: 0,
});

export const boardArea = style({flex: 1, minWidth: 0, height: '100%', display: 'flex'});
