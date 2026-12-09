import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const boardBar = style({display: 'flex', justifyContent: 'space-between'});

export const boardTitle = style({
	textAlign: 'center',
	fontSize: '22px',
	height: '27px',
	alignSelf: 'start',
});

export const boardControls = style({display: 'flex', gap: '10px'});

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
