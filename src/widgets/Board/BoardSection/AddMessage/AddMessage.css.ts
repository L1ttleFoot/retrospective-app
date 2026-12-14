import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const wrapper = style({
	display: 'flex',
	justifyContent: 'space-between',
	position: 'relative',
	minWidth: 150,
	height: 120,
	padding: 10,
	fontSize: 16,
	flexDirection: 'column',
	borderRadius: 12,
	border: '2px dashed var(--accent)',
	background: themeVars.backgroundThird,
	boxShadow: themeVars.boxShadow,
	wordWrap: 'break-word',
	overflowY: 'auto',
	'@media': {'screen and (max-width: 955px)': {width: '100%'}},
});

export const input = style({
	border: 'none',
	fontSize: 16,
	height: '100%',
	resize: 'none',
	background: themeVars.backgroundThird,
	color: themeVars.color,
	selectors: {'&:focus': {outline: 'none'}},
});
