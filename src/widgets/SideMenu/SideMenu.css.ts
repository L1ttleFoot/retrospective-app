import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const selector = recipe({
	base: {
		padding: '12px 18px',
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		width: '280px',
		overflowY: 'auto',
		borderRadius: 10,
		background: themeVars.backgroundSecond,
		boxShadow: themeVars.boxShadow,
		zIndex: 100,
		scrollbarGutter: 'stable',
		transition: 'width 500ms ease, padding 200ms ease',
	},

	variants: {
		collapsed: {true: {width: '64px', padding: '12px 5px', alignItems: 'center'}, false: {}},
	},

	defaultVariants: {collapsed: false},
});

export const header = recipe({
	base: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'flex-end',
		gap: 4,
		marginBottom: 10,
	},

	variants: {collapsed: {true: {flexDirection: 'column', justifyContent: 'center'}, false: {}}},

	defaultVariants: {collapsed: false},
});
