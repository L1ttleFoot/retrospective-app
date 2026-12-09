import {style} from '@vanilla-extract/css';

export const wrapper = style({backgroundColor: 'teal', height: '100%', display: 'flex'});

export const main = style({
	margin: 20,
	padding: 10,
	backgroundColor: 'white',
	flex: 1,
	borderRadius: 10,
	position: 'relative',
});

export const block = style({
	position: 'absolute',
	width: 100,
	height: 100,
	border: '3px solid teal',
	borderRadius: 10,
	padding: 10,
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	cursor: 'grab',
});

export const text = style({userSelect: 'none'});
