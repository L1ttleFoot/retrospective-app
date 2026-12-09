import {keyframes, style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

const slideUp = keyframes({
	from: {opacity: 0, transform: 'translateY(60px) scale(0.8)'},
	to: {opacity: 1, transform: 'translateY(0) scale(1)'},
});

export const addSectionsModel = style({
	width: '100%',
	flex: 1,
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
});

export const addSections = style({
	display: 'flex',
	flexDirection: 'column',
	borderRadius: 10,
	backgroundColor: themeVars.backgroundThird,
	boxShadow: themeVars.boxShadow,
	padding: '12px 24px',
	width: 500,
	height: 755,
	maxHeight: 800,
	animation: `${slideUp} .3s cubic-bezier(0.00,0.00,0.20,1.00) forwards`,
});
