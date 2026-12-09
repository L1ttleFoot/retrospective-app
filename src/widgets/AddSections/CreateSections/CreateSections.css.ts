import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const templateForm = style({
	display: 'flex',
	justifyContent: 'center',
	flexDirection: 'column',
	height: '100%',
	minHeight: 0,
	flex: 1,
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
