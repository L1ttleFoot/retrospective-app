import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const colorPicker = style({
	minWidth: 24,
	minHeight: 24,
	borderRadius: 5,
	border: 'none',
	padding: 0,
	cursor: 'pointer',
	margin: '0 10px',
});

export const colors = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: 10,
	borderRadius: 10,
	padding: 10,
	boxShadow: themeVars.boxShadow,
	backgroundColor: themeVars.backgroundFourth,
});

export const color = style({
	width: 20,
	height: 20,
	borderRadius: 5,
	border: 'none',
	padding: 0,
	cursor: 'pointer',
	transition: 'all 0.2s ease-in-out',
	selectors: {
		'&[data-selected="true"]': {transform: 'scale(1.1)'},
		'&:hover': {transform: 'scale(1.1)'},
	},
});
