import {keyframes, style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

const slideUp = keyframes({
	from: {opacity: 0, transform: 'translateY(60px) scale(0.8)'},
	to: {opacity: 1, transform: 'translateY(0) scale(1)'},
});

export const editBoard = style({
	display: 'flex',
	flexDirection: 'column',
	gap: 8,
	borderRadius: 10,
	backgroundColor: themeVars.backgroundThird,
	boxShadow: themeVars.boxShadow,
	padding: '12px 24px 20px',
	width: 500,
	maxWidth: '100%',
	maxHeight: '85vh',
	animation: `${slideUp} .3s cubic-bezier(0.00,0.00,0.20,1.00) forwards`,
});

export const sectionsConfig = style({
	marginTop: 6,
	flex: 1,
	overflowY: 'auto',
	minHeight: 0,
	paddingRight: 4,
	scrollbarGutter: 'stable',
});

export const sectionConfigRow = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	margin: '10px 0',
	padding: '12px 16px',
	borderRadius: 10,
	backgroundColor: themeVars.backgroundFourth,
	border: '2px solid',
	borderColor: themeVars.borderColor,

	selectors: {'&:first-child': {marginTop: 0}},
});

export const controlButtons = style({
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'flex-end',
	gap: 5,
	width: '100%',
});

export const confirmText = style({margin: 0, color: themeVars.color, lineHeight: 1.5});
