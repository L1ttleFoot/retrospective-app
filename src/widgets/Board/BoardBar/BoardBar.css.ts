import {style} from '@vanilla-extract/css';

export const boardBar = style({display: 'flex', justifyContent: 'space-between'});

export const boardTitle = style({
	margin: 0,
	textAlign: 'center',
	fontSize: '22px',
	fontWeight: 400,
	height: '27px',
	alignSelf: 'start',
});

export const boardControls = style({display: 'flex', alignItems: 'center', gap: '10px'});
