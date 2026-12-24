import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

export const currentReactions = recipe({
	base: {
		display: 'flex',
		alignItems: 'flex-end',
		font: 'inherit',
		fontSize: 14,
		appearance: 'none',
		borderRadius: 8,
		cursor: 'pointer',
		transition: 'all 0.2s ease-in-out',
		userSelect: 'none',
		color: themeVars.color,
		border: '2px solid color-mix(in srgb, var(--accent) 75%, transparent)',
		backgroundColor: themeVars.backgroundThird,
	},
	variants: {
		selected: {
			true: {
				color: 'white',
				backgroundColor: 'color-mix(in srgb, var(--accent), black 10%)',
				selectors: {'&:hover': {backgroundColor: 'var(--accent)', color: 'white'}},
			},
			false: {selectors: {'&:hover': {backgroundColor: themeVars.reactionHover, color: 'black'}}},
		},
		count: {true: {padding: '0px 6px 2px 2px'}, false: {padding: '0px 2px 2px 2px'}},
	},
	defaultVariants: {selected: false, count: false},
});

export const reactionValue = style({
	filter: 'drop-shadow(rgba(0, 0, 0, 0.5) 0px 0px 1px)',
	fontSize: 16,
});

export const reactionCount = style({color: 'inherit'});
