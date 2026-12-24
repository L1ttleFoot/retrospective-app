import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const item = recipe({
	base: {
		position: 'relative',
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		borderRadius: 10,
		background: themeVars.backgroundFourth,
		boxShadow: themeVars.itemShadow,
		flexShrink: 0,
		gap: 5,
		border: '2px solid transparent',
		transition: 'border-color 0.25s ease-in-out',
	},
	variants: {
		collapsed: {
			true: {
				padding: 0,
				height: 44,
				width: '100%',
				maxWidth: 44,
				minWidth: 0,
				alignSelf: 'center',
				justifyContent: 'center',
			},
			false: {paddingRight: 10, height: 'auto', width: '100%', justifyContent: 'flex-start'},
		},
		current: {true: {borderColor: themeVars.colors.primary}},
	},
	defaultVariants: {collapsed: false, current: false},
});

export const boardButton = recipe({
	base: {
		display: 'flex',
		alignItems: 'center',
		border: 0,
		background: 'transparent',
		font: 'inherit',
		color: 'inherit',
		padding: 0,
		textAlign: 'left',
		cursor: 'pointer',
		flex: 1,
		minWidth: 0,
		outline: 'none',
	},
	variants: {
		collapsed: {
			true: {width: '100%', height: '100%', justifyContent: 'center'},
			false: {padding: '10px 0 10px 10px'},
		},
	},
	defaultVariants: {collapsed: false},
});

export const info = style({display: 'flex', flexDirection: 'column'});

export const createdDate = style({fontSize: 11, color: themeVars.colorSecond});

export const initials = style({
	fontSize: 14,
	fontWeight: 600,
	color: themeVars.color,
	userSelect: 'none',
});

export const tooltip = style({
	padding: '6px 10px',
	borderRadius: 8,
	background: themeVars.backgroundFourth,
	border: `1px solid ${themeVars.borderColor}`,
	color: themeVars.color,
	fontSize: 12,
	maxWidth: 320,
	boxShadow: themeVars.boxShadow,
	zIndex: 200,
	pointerEvents: 'none',
});
