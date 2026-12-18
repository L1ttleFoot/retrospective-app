import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const chip = style({
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	minWidth: 0,
	maxWidth: '100%',
	height: 34,
	padding: '0 10px 0 4px',
	border: 'none',
	borderRadius: 20,
	background: 'transparent',
	color: themeVars.color,
	fontFamily: 'inherit',
	fontSize: 14,
	cursor: 'pointer',

	selectors: {
		'&:hover': {background: themeVars.hoverBackground},
		'&:focus-visible': {outline: `2px solid ${themeVars.colors.primary}`, outlineOffset: 2},
	},
});

export const chipCompact = style({justifyContent: 'center', width: 34, padding: 0});

export const avatar = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 26,
	height: 26,
	borderRadius: '50%',
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
	fontSize: 12,
	fontWeight: 600,
});

export const userName = style({
	flex: 1,
	minWidth: 0,
	maxWidth: 180,
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
});

export const menu = style({
	display: 'flex',
	flexDirection: 'column',
	gap: 2,
	minWidth: 220,
	padding: 6,
	borderRadius: 10,
	background: themeVars.backgroundThird,
	border: `1px solid ${themeVars.borderColor}`,
	boxShadow: themeVars.boxShadow,
});

export const item = style({
	display: 'flex',
	alignItems: 'center',
	gap: 10,
	height: 36,
	padding: '0 10px',
	border: 'none',
	borderRadius: 8,
	background: 'transparent',
	color: themeVars.color,
	fontFamily: 'inherit',
	fontSize: 14,
	textAlign: 'left',
	cursor: 'pointer',

	selectors: {
		'&:hover': {background: themeVars.hoverBackground},
		'&:focus-visible': {outline: `2px solid ${themeVars.colors.primary}`, outlineOffset: -2},
	},
});

export const separator = style({height: 1, margin: '5px 4px', background: themeVars.borderColor});

export const themeRow = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	height: 36,
	padding: '0 10px',
	fontSize: 14,
});

export const themeLabel = style({display: 'flex', alignItems: 'center', gap: 10});
