import {createTheme, createThemeContract} from '@vanilla-extract/css';

import {darkPalette, lightPalette, theme} from './theme';

export const themeVars = createThemeContract({
	colors: {primary: null, secondary: null, default: null, error: null},

	backgroundPrimary: null,
	backgroundSecond: null,
	backgroundThird: null,
	backgroundFourth: null,
	backgroundFifth: null,

	hoverBackground: null,
	hoverAccentBackground: null,

	color: null,
	colorSecond: null,

	borderColor: null,
	hoverBorderColor: null,

	disabled: null,

	boxShadow: null,

	toast: {
		success: {backgroundColor: null, color: null, borderColor: null},
		error: {backgroundColor: null, color: null, borderColor: null},
		warning: {backgroundColor: null, color: null, borderColor: null},
		info: {backgroundColor: null, color: null, borderColor: null},
	},
});

export const lightTheme = createTheme(themeVars, {
	colors: theme.colors,
	...lightPalette,
	toast: {
		success: {backgroundColor: '#edf7ed', color: '#1e4620', borderColor: '#c3e6cb'},
		error: {backgroundColor: '#fdeded', color: '#5f2120', borderColor: '#f5c6cb'},
		warning: {backgroundColor: '#fff4e5', color: '#663c00', borderColor: '#ffeeba'},
		info: {backgroundColor: '#e5f6fd', color: '#014361', borderColor: '#bee5eb'},
	},
});

export const darkTheme = createTheme(themeVars, {
	colors: theme.colors,
	...darkPalette,
	toast: {
		success: {backgroundColor: '#303030', color: '#4ade80', borderColor: 'rgba(74, 222, 128, 0.4)'},
		error: {backgroundColor: '#303030', color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.4)'},
		warning: {backgroundColor: '#303030', color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.4)'},
		info: {backgroundColor: '#303030', color: '#60a5fa', borderColor: 'rgba(96, 165, 251, 0.4)'},
	},
});

export const themes = {light: lightTheme, dark: darkTheme} as const;
