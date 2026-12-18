import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const page = style({
	width: '100%',
	maxWidth: 620,
	display: 'flex',
	flexDirection: 'column',
	gap: 14,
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

export const pageTitle = style({margin: 0, fontSize: 20, fontWeight: 600, color: themeVars.color});

export const settings = style({marginLeft: 'auto'});

export const card = style({
	display: 'flex',
	flexDirection: 'column',
	padding: 28,
	borderRadius: 10,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,
});

export const identity = style({display: 'flex', alignItems: 'center', gap: 16});

export const avatar = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flex: 'none',
	width: 64,
	height: 64,
	borderRadius: '50%',
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
	fontSize: 26,
	fontWeight: 600,
});

export const name = style({
	fontSize: 22,
	fontWeight: 600,
	lineHeight: 1.2,
	overflowWrap: 'anywhere',
});

export const login = style({
	marginTop: 2,
	fontSize: 14,
	color: themeVars.colorSecond,
	overflowWrap: 'anywhere',
});

export const divider = style({height: 1, margin: '22px 0', background: themeVars.borderColor});

export const form = style({display: 'flex', flexDirection: 'column', gap: 6});

export const labelRow = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 10,
});

export const label = style({fontSize: 13, color: themeVars.colorSecond});

export const counter = style({fontSize: 12, color: themeVars.colorSecond});

export const hint = style({marginTop: 6, fontSize: 12, color: themeVars.colorSecond});

export const actions = style({display: 'flex', justifyContent: 'flex-end', marginTop: 18});

export const sectionTitle = style({
	margin: '0 0 10px',
	fontSize: 13,
	textTransform: 'uppercase',
	letterSpacing: '0.06em',
	color: themeVars.colorSecond,
});

export const list = style({margin: 0});

export const item = style({display: 'flex', flexDirection: 'column', gap: 2, padding: '10px 0'});

export const itemLabel = style({margin: 0, fontSize: 13, color: themeVars.colorSecond});

export const itemValue = style({margin: 0, fontSize: 16, overflowWrap: 'anywhere'});

export const logoutRow = style({marginTop: 14});
