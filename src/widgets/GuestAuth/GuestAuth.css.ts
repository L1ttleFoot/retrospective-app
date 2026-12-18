import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const guestAuth = style({
	display: 'flex',
	flexDirection: 'column',
	gap: 16,
	maxWidth: 360,
	width: '100%',
	margin: 'auto',
	alignSelf: 'center',
	flexShrink: 0,
	padding: 24,
	borderRadius: 10,
	background: themeVars.backgroundThird,
	boxShadow: themeVars.itemShadow,
});

export const header = style({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	gap: 12,
});

export const title = style({margin: 0, fontSize: 22});

export const form = style({display: 'flex', flexDirection: 'column', gap: 16});

export const errorMessage = style({color: themeVars.colors.error, fontSize: 13});
