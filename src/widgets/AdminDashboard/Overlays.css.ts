import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const overlay = style({position: 'fixed', inset: 0, zIndex: 3});

export const drawer = style({
	position: 'fixed',
	top: 0,
	right: 0,
	bottom: 0,
	zIndex: 3,
	width: 380,
	maxWidth: '92vw',
	display: 'flex',
	flexDirection: 'column',
	gap: 16,
	padding: 20,
	background: themeVars.backgroundSecond,
	color: themeVars.color,
	borderLeft: `1px solid ${themeVars.borderColor}`,
	boxShadow: themeVars.boxShadow,
	overflowY: 'auto',

	'@media': {'screen and (max-width: 760px)': {width: '92vw', maxWidth: 380}},
});

export const drawerHeader = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 12,
});

export const title = style({margin: 0, fontSize: 18, fontWeight: 600});

export const closeButton = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	width: 32,
	height: 32,
	border: 'none',
	borderRadius: 8,
	background: 'transparent',
	color: themeVars.color,
	cursor: 'pointer',
	transition: 'background-color 0.2s ease-in-out',

	selectors: {
		'&:hover': {background: themeVars.hoverBackground},
		'&:focus-visible': {outline: `2px solid ${themeVars.colors.primary}`, outlineOffset: 2},
	},
});

export const drawerBody = style({display: 'flex', flexDirection: 'column', gap: 16});

export const confirm = style({
	position: 'fixed',
	top: '50%',
	left: '50%',
	transform: 'translate(-50%, -50%)',
	zIndex: 3,
	width: 'min(420px, 92vw)',
	display: 'flex',
	flexDirection: 'column',
	gap: 16,
	padding: 20,
	borderRadius: 12,
	background: themeVars.backgroundSecond,
	color: themeVars.color,
	border: `1px solid ${themeVars.borderColor}`,
	boxShadow: themeVars.boxShadow,
});

export const confirmMessage = style({margin: 0, color: themeVars.colorSecond, lineHeight: 1.5});

export const actions = style({display: 'flex', justifyContent: 'flex-end', gap: 12});

export const dangerButton = style({
	selectors: {'&:not(:disabled)': {background: themeVars.colors.error}},
});
