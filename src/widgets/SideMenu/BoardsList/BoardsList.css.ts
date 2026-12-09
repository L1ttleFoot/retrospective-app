import {recipe} from '@vanilla-extract/recipes';

export const boardsList = recipe({
	base: {
		padding: '0 0 5px',
		width: '100%',
		marginTop: 10,
		display: 'flex',
		flexDirection: 'column',
		gap: 10,
		marginBottom: 10,
	},

	// в свёрнутом рейле плитки занимают всю ширину, в развёрнутом отступ даёт место тени карточек
	variants: {collapsed: {true: {}, false: {padding: '0 10px 5px'}}},

	defaultVariants: {collapsed: false},
});
