import {keyframes, style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

const riffle = keyframes({
	'0%, 30%, 100%': {transform: 'translate(0, 0) rotate(0deg)'},
	'15%': {transform: 'translate(54px, -10px) rotate(9deg)'},
});

export const wrapper = style({
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	gap: '24px',
	position: 'absolute',
	top: 0,
	left: 0,
	background: themeVars.backgroundPrimary,
});

export const stack = style({position: 'relative', width: '72px', height: '72px'});

export const card = style({
	position: 'absolute',
	width: '56px',
	height: '56px',
	borderRadius: '8px',
	boxShadow: themeVars.boxShadow,
	animation: `${riffle} 1.8s ease-in-out infinite`,
	'@media': {'(prefers-reduced-motion: reduce)': {animation: 'none'}},
});

export const cardPrimary = style({
	top: 0,
	left: '16px',
	zIndex: 3,
	background: themeVars.colors.primary,
});

export const cardError = style({
	top: '6px',
	left: '8px',
	zIndex: 2,
	background: themeVars.colors.error,
	animationDelay: '0.25s',
});

export const cardSecondary = style({
	top: '12px',
	left: 0,
	zIndex: 1,
	background: themeVars.colors.secondary,
	animationDelay: '0.5s',
});

export const caption = style({fontSize: '18px', color: themeVars.colorSecond});
