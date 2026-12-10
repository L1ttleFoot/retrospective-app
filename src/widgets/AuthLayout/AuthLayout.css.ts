import {keyframes, style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

const MEDEO = "'Medeo Sans', 'Roboto', Arial, sans-serif";

const riffle = keyframes({
	'0%, 35%, 100%': {transform: 'translate(0, 0) rotate(0deg)'},
	'18%': {transform: 'translate(7px, -4px) rotate(8deg)'},
});

export const app = style({
	display: 'grid',
	gridTemplateColumns: 'minmax(0, 44fr) minmax(0, 56fr)',
	gap: 10,
	width: '100%',
	height: '100%',
	padding: 20,
	background: themeVars.backgroundPrimary,
	color: themeVars.color,

	'@media': {'screen and (max-width: 900px)': {gridTemplateColumns: '1fr', gap: 0, padding: 0}},
});

export const brand = style({
	display: 'flex',
	flexDirection: 'column',
	padding: '40px',
	borderRadius: 10,
	background: themeVars.hoverAccentBackground,
	overflow: 'hidden',

	'@media': {'screen and (max-width: 900px)': {display: 'none'}},
});

export const header = style({display: 'flex', flexDirection: 'column', gap: 6});

export const wordmark = style({
	display: 'flex',
	alignItems: 'center',
	gap: 10,
	fontFamily: MEDEO,
	fontSize: 22,
	fontWeight: 600,
});

export const tagline = style({color: themeVars.colorSecond, fontSize: 14});

export const mark = style({position: 'relative', width: 26, height: 26, flexShrink: 0});
export const markSquare = style({
	position: 'absolute',
	width: 18,
	height: 18,
	borderRadius: 5,
	display: 'block',
	animation: `${riffle} 2s ease-in-out infinite`,

	'@media': {'(prefers-reduced-motion: reduce)': {animation: 'none'}},
});
export const markRed = style({background: '#e85d04', left: 0, bottom: 0, animationDelay: '0.6s'});
export const markBlue = style({background: '#0096c7', left: 4, top: 4, animationDelay: '0.3s'});
export const markGreen = style({background: '#52b788', left: 8, top: 0});

export const boardPreview = style({
	display: 'grid',
	gridTemplateColumns: 'repeat(3, 1fr)',
	gap: 12,
	marginTop: 'auto',
	width: '100%',
});

export const column = style({minWidth: 0});

export const columnTitle = style({
	margin: '0 0 8px',
	fontSize: 12,
	fontWeight: 500,
	textAlign: 'center',
	whiteSpace: 'nowrap',
	overflow: 'hidden',
	textOverflow: 'ellipsis',
});

export const card = style({
	marginBottom: 10,
	padding: '11px 12px',
	minHeight: 54,
	border: '2px solid',
	borderRadius: 10,
	background: themeVars.backgroundThird,
	boxShadow: themeVars.boxShadow,
	fontSize: 12.5,
	lineHeight: 1.35,
	overflow: 'hidden',
	overflowWrap: 'anywhere',
});

export const chip = style({
	display: 'block',
	width: 'fit-content',
	marginTop: 6,
	padding: '1px 6px',
	borderRadius: 6,
	background: themeVars.hoverAccentBackground,
	fontSize: 10,
});

export const auth = style({
	position: 'relative',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: '40px 24px',
	minWidth: 0,
	borderRadius: 10,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,

	'@media': {'screen and (max-width: 900px)': {borderRadius: 0, boxShadow: 'none'}},
});

export const inner = style({width: '100%', maxWidth: 360});

export const settings = style({position: 'absolute', top: 16, right: 16});

export const mobileBrand = style({
	display: 'none',
	alignItems: 'center',
	gap: 8,
	position: 'absolute',
	top: 18,
	left: 20,
	fontFamily: MEDEO,
	fontSize: 18,
	fontWeight: 600,

	'@media': {'screen and (max-width: 900px)': {display: 'flex'}},
});
