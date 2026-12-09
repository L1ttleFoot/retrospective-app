import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const adminDashboard = style({
	padding: 20,
	height: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'stretch',
	gap: 20,
	borderRadius: 10,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,

	'@media': {
		'screen and (max-width: 660px)': {flexDirection: 'column', justifyContent: 'flex-start'},
	},
});

export const dashboardHeader = style({textAlign: 'center'});

export const dashboardBody = style({});

export const tabs = style({display: 'flex', height: 40, alignItems: 'end'});

export const createWrapper = style({display: 'flex', flexDirection: 'column'});

export const createActions = style({display: 'flex', gap: 20});
