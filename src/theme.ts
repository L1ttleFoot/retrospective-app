export const theme = {
	colors: {primary: '#52b788', secondary: '#3d3bee', default: '#adb5bd', error: 'tomato'},
	currentTheme: 'light',
};

export const darkPalette = {
	backgroundPrimary: '#121212',
	backgroundSecond: '#212121',
	backgroundThird: '#303030',
	backgroundFourth: '#424242',
	backgroundFifth: '#525252',

	hoverBackground: '#525252',
	hoverAccentBackground: 'rgba(98, 250, 179, 0.14)',

	color: '#d1d1d1',
	colorSecond: '#a5a5a5',

	borderColor: '#ffffff14',
	hoverBorderColor: 'rgba(255, 255, 255, 0.24)',

	disabled: '#3a3a3a',

	boxShadow: 'none',
};

export const lightPalette = {
	backgroundPrimary: '#ffffff',
	backgroundSecond: 'rgb(255, 255, 255)',
	backgroundThird: 'rgb(255, 255, 255)',
	backgroundFourth: 'rgb(255, 255, 255)',
	backgroundFifth: 'rgb(255, 255, 255)',

	hoverBackground: '#f1f4f9',
	hoverAccentBackground: 'rgba(82, 183, 136, 0.14)',

	color: '#414141',
	colorSecond: 'rgba(0, 0, 0, 0.6)',

	borderColor: '#ebebeb',
	hoverBorderColor: '#c8d0db',

	disabled: '#f5f5f7',

	boxShadow: '0 4px 16px 0 rgba(61, 72, 108, 0.16)',
};

export const themePallets = {light: lightPalette, dark: darkPalette} as const;
