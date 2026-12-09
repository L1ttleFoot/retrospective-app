import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const textArea = style({
	border: 'none',
	fontSize: 16,
	height: '100%',
	resize: 'none',
	background: themeVars.backgroundThird,
	color: themeVars.color,

	selectors: {'&:focus': {outline: 'none'}},
});
