import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const root = style({
	margin: 'auto',
	width: '100%',
	maxWidth: 560,
	padding: '16px 0',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	textAlign: 'center',
});

export const icon = style({
	width: 64,
	height: 64,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	marginBottom: 16,
	borderRadius: 16,
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
});

export const title = style({margin: '0 0 8px', fontSize: 24, fontWeight: 500});

export const subtitle = style({margin: '0 0 24px', fontSize: 14, color: themeVars.colorSecond});

export const steps = style({
	margin: 0,
	padding: 0,
	listStyle: 'none',
	display: 'flex',
	flexWrap: 'wrap',
	justifyContent: 'center',
	gap: '10px 20px',
});

export const step = style({display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 13});

export const stepNum = style({
	width: 20,
	height: 20,
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	flexShrink: 0,
	borderRadius: '50%',
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
	fontSize: 11,
	fontWeight: 600,
});
