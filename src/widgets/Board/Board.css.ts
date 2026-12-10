import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const board = style({
	flex: 1,
	padding: '20px',
	width: '100%',
	height: '100%',
	display: 'flex',
	flexDirection: 'column',
	gap: '20px',
	overflowY: 'auto',
	borderRadius: '10px',
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,
	position: 'relative',
});

export const sections = style({
	display: 'flex',
	justifyContent: 'space-around',
	alignItems: 'stretch',
	flex: '1 1 0',
});

export const emptyState = style({
	flex: 1,
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	gap: 12,
	textAlign: 'center',
	color: themeVars.colorSecond,
});

export const emptyText = style({maxWidth: 420, margin: 0});
