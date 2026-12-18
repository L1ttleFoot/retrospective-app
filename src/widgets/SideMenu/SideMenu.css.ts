import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const selector = recipe({
	base: {
		padding: '12px 10px',
		height: '100%',
		display: 'flex',
		flexDirection: 'column',
		width: '280px',
		overflow: 'clip',
		borderRadius: 10,
		background: themeVars.backgroundSecond,
		boxShadow: themeVars.boxShadow,
	},

	variants: {collapsed: {true: {width: '64px', padding: '12px 0'}, false: {}}},

	defaultVariants: {collapsed: false},
});

export const scrollArea = recipe({
	base: {
		flex: 1,
		minHeight: 0,
		width: '100%',
		display: 'flex',
		flexDirection: 'column',
		overflowY: 'auto',
	},

	variants: {
		collapsed: {
			true: {
				width: '100%',
				padding: 0,
				scrollbarWidth: 'none',
				selectors: {'&::-webkit-scrollbar': {width: 0, height: 0}},
			},
			false: {width: '260px', padding: 10},
		},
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

export const footer = recipe({
	base: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 8,
		minWidth: 0,
		marginTop: 8,
	},

	variants: {collapsed: {true: {flexDirection: 'column', justifyContent: 'center'}, false: {}}},

	defaultVariants: {collapsed: false},
});

export const account = recipe({
	base: {display: 'flex', flex: 1, minWidth: 0},

	variants: {collapsed: {true: {flex: 'none', justifyContent: 'center'}, false: {}}},

	defaultVariants: {collapsed: false},
});
