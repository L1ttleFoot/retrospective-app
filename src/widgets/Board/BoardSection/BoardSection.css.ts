import {style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

export const boardSection = style({
	minWidth: 200,
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
});

export const boardSectionHeader = style({
	width: '100%',
	height: 24,
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'center',
	alignItems: 'center',
	gap: 8,
});

export const boardSectionBody = recipe({
	base: {
		width: '100%',
		height: '100%',
		minHeight: 50,
		display: 'grid',
		gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
		gap: 10,
		alignContent: 'start',
		transition: 'background-color 200ms ease-in-out, min-height 200ms ease-in-out',
		padding: 10,
		borderRadius: 10,

		selectors: {"&[data-over='true']": {background: 'rgba(0, 128, 128, 0.1)', minHeight: 120}},

		'@media': {'screen and (max-width: 955px)': {justifyContent: 'center'}},
	},

	variants: {draggingOver: {true: {background: 'rgba(0, 128, 128, 0.1)', minHeight: 120}}},

	defaultVariants: {draggingOver: false},
});
