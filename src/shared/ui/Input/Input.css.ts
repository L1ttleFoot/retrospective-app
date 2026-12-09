import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const inputWrapper = style({
	position: 'relative',
	width: '100%',
	display: 'flex',
	alignItems: 'center',
});

export const input = recipe({
	base: {
		width: '100%',
		height: 45,
		padding: 8,
		fontWeight: 400,
		fontSize: 16,
		lineHeight: 1.28,
		boxSizing: 'border-box',
		backgroundColor: 'transparent',
		borderRadius: 10,
		borderWidth: 2,
		borderStyle: 'solid',
		borderColor: themeVars.borderColor,
		color: themeVars.color,
		transition: 'border-color 0.3s ease',

		selectors: {
			'&:focus': {outline: 'none', borderColor: themeVars.colors.primary},
			'&::placeholder': {color: themeVars.colorSecond},
		},
	},

	variants: {error: {true: {borderColor: themeVars.colors.error}}},

	defaultVariants: {error: false},
});

export const label = style({
	position: 'absolute',
	top: '50%',
	left: 10,
	transform: 'translateY(-50%)',
	transition: 'all 0.3s ease',
	pointerEvents: 'none',
	color: '#aaa',
});
