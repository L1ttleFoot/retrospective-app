import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const title = style({margin: '0 0 24px', fontSize: 28, fontWeight: 500});

export const form = style({display: 'flex', flexDirection: 'column', gap: 16});

export const errorMessage = style({color: themeVars.colors.error, fontSize: 13});

export const footer = style({
	marginTop: 20,
	textAlign: 'center',
	fontSize: 14,
	color: themeVars.colorSecond,
});
