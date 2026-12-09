import {globalStyle, keyframes, style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

const fadeSlideOut = keyframes({
	from: {opacity: 0, transform: 'translateY(-20px)'},
	to: {opacity: 1, transform: 'translateY(0)'},
});

const fadeSlideIn = keyframes({
	from: {opacity: 0, transform: 'translateY(20px)'},
	to: {opacity: 1, transform: 'translateY(0)'},
});

export const createTemplateWrapper = style({
	height: 65,
	display: 'flex',
	alignItems: 'center',
	width: '100%',
});

export const createTemplateRow = style({
	display: 'flex',
	alignItems: 'center',
	gap: 12,
	width: '100%',
	height: 65,
	cursor: 'pointer',
	borderRadius: 10,
	padding: '8px 12px',
	transition: 'background-color 0.2s ease-in-out',
	animation: `${fadeSlideOut} .8s cubic-bezier(0.16, 1, 0.3, 1)`,

	selectors: {'&:hover': {backgroundColor: themeVars.hoverAccentBackground}},
});

globalStyle(`${createTemplateRow} > svg`, {flexShrink: 0});

export const saveTemplateRow = style({
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	width: '100%',
	height: 65,
	padding: '8px 12px',
	borderRadius: 10,
	backgroundColor: themeVars.backgroundFourth,
	border: `2px solid ${themeVars.borderColor}`,
	animation: `${fadeSlideIn} .8s cubic-bezier(0.16, 1, 0.3, 1)`,
});
