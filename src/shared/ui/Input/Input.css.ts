import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const inputWrapper = style({
	position: 'relative',
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'stretch',
	gap: 4,
});

export const control = style({position: 'relative', width: '100%'});

export const input = recipe({
	base: {
		width: '100%',
		height: 45,
		padding: 8,
		fontWeight: 400,
		fontSize: 16,
		lineHeight: 1.28,
		boxSizing: 'border-box',
		backgroundColor: themeVars.backgroundThird,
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

	variants: {
		error: {
			true: {
				borderColor: themeVars.colors.error,
				selectors: {'&:focus': {borderColor: themeVars.colors.error}},
			},
		},
		withAddon: {true: {paddingRight: 44}},
	},

	defaultVariants: {error: false, withAddon: false},
});

export const rightSlot = style({
	position: 'absolute',
	top: '50%',
	right: 8,
	transform: 'translateY(-50%)',
	display: 'flex',
	alignItems: 'center',
});

export const label = style({fontSize: 13, color: themeVars.colorSecond});

export const requiredLabel = style({
	selectors: {'&::after': {content: '"*"', marginLeft: 2, color: themeVars.colors.error}},
});

export const errorText = style({fontSize: 12, lineHeight: 1.3, color: themeVars.colors.error});
