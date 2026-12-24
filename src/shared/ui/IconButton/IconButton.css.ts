import {globalStyle} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {sizes} from '@/consts/styles';
import {themeVars} from '@/src/theme.css';

export const iconButton = recipe({
	base: {
		background: 'transparent',
		border: 'none',
		padding: 0,
		transition: 'all 0.3s ease-in-out',
		selectors: {
			'&:hover:not(:disabled)': {
				backgroundColor: 'color-mix(in srgb, currentColor 30%, transparent)',
				borderRadius: '4px',
			},
			'&:disabled': {opacity: 0.4, cursor: 'default'},
		},
	},
	variants: {
		size: {
			big: {width: sizes.big, height: sizes.big, minWidth: sizes.big, minHeight: sizes.big},
			medium: {
				width: sizes.medium,
				height: sizes.medium,
				minWidth: sizes.medium,
				minHeight: sizes.medium,
			},
			small: {
				width: sizes.small,
				height: sizes.small,
				minWidth: sizes.small,
				minHeight: sizes.small,
			},
			verySmall: {
				width: sizes.verySmall,
				height: sizes.verySmall,
				minWidth: sizes.verySmall,
				minHeight: sizes.verySmall,
			},
		},
		withTheme: {true: {color: themeVars.color}, false: {color: themeVars.colors.primary}},
	},
	defaultVariants: {size: 'medium', withTheme: false},
});

globalStyle(`${iconButton.classNames.base} svg`, {width: '100%', height: '100%'});
