import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const wrapper = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'flex-start',
	height: '100%',
	padding: 20,
	gap: 10,
	background: themeVars.backgroundPrimary,
	color: themeVars.color,
});

export const template = style({height: '100%', width: '100%'});

export const chartWrapper = style({
	width: '70%',
	borderRadius: 10,
	background: 'rgb(255, 255, 255)',
	boxShadow: '0 4px 16px 0 rgba(61, 72, 108, 0.16)',
	height: 500,
});

export const testSandboxes = style({
	minHeight: 500,
	minWidth: 500,
	border: '1px solid teal',
	borderRadius: 10,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	fontSize: 25,
});
