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
