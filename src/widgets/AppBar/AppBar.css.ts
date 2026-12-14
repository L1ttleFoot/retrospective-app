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

export const brand = style({
	fontSize: 15,
	fontWeight: 600,
	color: themeVars.color,
	whiteSpace: 'nowrap',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
});

export const loginButton = style({
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	height: 34,
	padding: '0 14px',
	border: `1px solid ${themeVars.colors.primary}`,
	borderRadius: 8,
	background: 'transparent',
	color: themeVars.color,
	fontSize: 14,
	cursor: 'pointer',

	selectors: {'&:hover': {background: themeVars.hoverAccentBackground}},
});
