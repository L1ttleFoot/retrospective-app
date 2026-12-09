import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const modal = style({
	background: themeVars.backgroundThird,
	borderRadius: 10,
	padding: 10,
	maxWidth: 210,
	boxShadow: '0 4px 16px 0 rgba(61, 72, 108, 0.16)',
});
