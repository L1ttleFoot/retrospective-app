import {style} from '@vanilla-extract/css';

export const button = style({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	gap: 8,
	width: '100%',
	height: 45,
	border: 'none',
	borderRadius: 10,
	backgroundColor: '#2AABEE',
	color: '#fff',
	fontSize: 16,
	fontWeight: 500,
	cursor: 'pointer',

	selectors: {
		'&:hover:not(:disabled)': {backgroundColor: '#229ED9'},
		'&:disabled': {cursor: 'not-allowed', opacity: 0.6},
	},
});
