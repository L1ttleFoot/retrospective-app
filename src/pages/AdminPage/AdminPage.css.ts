import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const wrapper = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'flex-start',
	height: '100%',
	padding: 20,
	gap: 10,
	background: themeVars.backgroundPrimary,
	color: themeVars.color,
});

export const adminPage = style({height: '100%', width: '100%'});
