import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const reactionItem = style({
	cursor: 'pointer',
	minWidth: 22,
	transition: 'background-color .3s ease',
	borderRadius: 5,
	border: 'none',
	padding: 0,
	background: 'transparent',
	font: 'inherit',
	color: 'inherit',
	appearance: 'none',

	':hover': {backgroundColor: themeVars.hoverBackground},
});
