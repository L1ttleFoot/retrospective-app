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

export const page = style({
	display: 'flex',
	flexDirection: 'column',
	gap: 10,
	height: '100%',
	width: '100%',
});

export const header = style({display: 'flex', alignItems: 'center', gap: 12});

export const backLink = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: 5,
	fontSize: 13,
	color: themeVars.colorSecond,
	textDecoration: 'none',
	padding: '5px 8px',
	marginLeft: -8,
	borderRadius: 8,
	transition: 'color .2s, background .2s',
	selectors: {
		'&:hover': {color: themeVars.color, background: themeVars.hoverBackground},
		'&:focus-visible': {outline: `2px solid ${themeVars.colors.primary}`, outlineOffset: 1},
	},
});

export const title = style({margin: 0, fontSize: 20, fontWeight: 600, color: themeVars.color});

export const settings = style({marginLeft: 'auto'});

export const adminPage = style({flex: 1, minHeight: 0, width: '100%'});
