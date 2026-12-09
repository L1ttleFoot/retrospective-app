import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const tabWrapper = style({display: 'flex', alignItems: 'center', gap: 8});

export const tabInput = style({position: 'absolute', opacity: 0, width: 0, height: 0});

export const tabStyled = recipe({
	base: {
		padding: 6,
		display: 'inline-block',
		border: 'none',
		borderTopLeftRadius: 3,
		borderTopRightRadius: 3,
		backgroundColor: themeVars.colors.primary,
		position: 'relative',
		cursor: 'pointer',
		transition: 'background-color 0.3s ease-in-out',
		zIndex: 1,
		boxShadow: 'inset -1px 0 #0a0a0a, inset 1px 1px #dfdfdf, inset -2px 0 grey, inset 2px 2px #fff',

		selectors: {'&:disabled': {backgroundColor: themeVars.disabled, cursor: 'default'}},
	},

	variants: {
		checked: {
			true: {
				backgroundColor: 'silver',
				marginLeft: -3,
				paddingBottom: 2,
				position: 'relative',
				height: 34,
				zIndex: 8,
			},
		},
	},

	defaultVariants: {checked: false},
});

export const tabLabel = recipe({
	base: {
		display: 'flex',
		alignItems: 'center',
		gap: 8,
		fontSize: 14,
		lineHeight: 1.25,
		fontWeight: 500,
		cursor: 'pointer',
	},

	variants: {disabled: {true: {cursor: 'default'}}},

	defaultVariants: {disabled: false},
});
