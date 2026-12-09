import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const appBar = style({
	height: 50,
	width: '100%',
	padding: 10,
	borderRadius: 10,
	display: 'flex',
	alignItems: 'center',
	gap: 5,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,
});
