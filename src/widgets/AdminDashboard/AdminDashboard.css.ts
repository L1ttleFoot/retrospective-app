import {style} from '@vanilla-extract/css';

import {themeVars} from '@/src/theme.css';

export const layout = style({
	display: 'flex',
	alignItems: 'flex-start',
	gap: 20,

	'@media': {'screen and (max-width: 760px)': {flexDirection: 'column'}},
});

export const nav = style({
	width: 220,
	flexShrink: 0,
	display: 'flex',
	flexDirection: 'column',
	gap: 4,
	padding: 14,
	borderRadius: 10,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,

	'@media': {
		'screen and (max-width: 760px)': {
			width: '100%',
			flexDirection: 'row',
			flexWrap: 'wrap',
			alignItems: 'center',
		},
	},
});

export const navTitle = style({
	margin: '0 0 6px',
	fontSize: 12,
	fontWeight: 600,
	letterSpacing: '0.06em',
	textTransform: 'uppercase',
	color: themeVars.colorSecond,

	'@media': {'screen and (max-width: 760px)': {display: 'none'}},
});

export const navItem = style({
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	width: '100%',
	height: 36,
	boxSizing: 'border-box',
	padding: '0 10px',
	border: 'none',
	borderRadius: 8,
	background: 'transparent',
	color: themeVars.color,
	fontFamily: 'inherit',
	fontSize: 14,
	textAlign: 'left',
	textDecoration: 'none',
	cursor: 'pointer',
	transition: 'background-color 0.2s ease-in-out, color 0.2s ease-in-out',

	selectors: {
		'&:hover': {background: themeVars.hoverBackground},
		'&:focus-visible': {outline: `2px solid ${themeVars.colors.primary}`, outlineOffset: 1},
		'&[aria-current="page"]': {
			background: themeVars.hoverAccentBackground,
			color: themeVars.colors.primary,
			fontWeight: 600,
		},
	},

	'@media': {'screen and (max-width: 760px)': {width: 'auto'}},
});

export const count = style({marginLeft: 'auto', fontSize: 12, color: themeVars.colorSecond});

export const main = style({flex: 1, minWidth: 0});

export const panel = style({
	padding: 20,
	borderRadius: 10,
	background: themeVars.backgroundSecond,
	boxShadow: themeVars.boxShadow,
});

export const sectionHead = style({
	display: 'flex',
	alignItems: 'center',
	flexWrap: 'wrap',
	gap: 12,
	marginBottom: 14,
});

export const sectionTitle = style({
	margin: 0,
	fontSize: 18,
	fontWeight: 600,
	color: themeVars.color,
});

export const sectionCount = style({fontSize: 13, color: themeVars.colorSecond});

export const sectionActions = style({
	marginLeft: 'auto',
	display: 'flex',
	alignItems: 'center',
	flexWrap: 'nowrap',
	flexShrink: 0,
	gap: 10,

	'@media': {'screen and (max-width: 760px)': {width: '100%', marginLeft: 0, flexWrap: 'wrap'}},
});

export const searchInput = style({
	boxSizing: 'border-box',
	width: 220,
	maxWidth: '100%',
	height: 32,
	padding: '0 10px',
	borderRadius: 8,
	border: `1px solid ${themeVars.borderColor}`,
	background: themeVars.backgroundThird,
	color: themeVars.color,
	fontFamily: 'inherit',
	fontSize: 14,
	transition: 'border-color 0.2s ease',

	selectors: {
		'&::placeholder': {color: themeVars.colorSecond},
		'&:focus': {outline: 'none', borderColor: themeVars.colors.primary},
	},

	'@media': {'screen and (max-width: 760px)': {flex: 1, minWidth: 0, width: 'auto'}},
});

export const tableWrap = style({
	maxWidth: '100%',
	maxHeight: 'calc(100vh - 200px)',
	overflow: 'auto',

	'@media': {'screen and (max-width: 760px)': {maxHeight: '60vh'}},
});

export const table = style({width: '100%', borderCollapse: 'separate', borderSpacing: 0});

export const th = style({
	position: 'sticky',
	top: 0,
	zIndex: 1,
	padding: '8px 10px',
	textAlign: 'left',
	fontSize: 12,
	fontWeight: 500,
	color: themeVars.colorSecond,
	background: themeVars.backgroundSecond,
	borderBottom: `1px solid ${themeVars.borderColor}`,
	whiteSpace: 'nowrap',
});

export const td = style({
	padding: '10px',
	verticalAlign: 'middle',
	borderBottom: `1px solid ${themeVars.borderColor}`,
});

export const actionsCell = style({width: '1%', textAlign: 'right', whiteSpace: 'nowrap'});

export const rowActions = style({display: 'inline-flex', alignItems: 'center', gap: 4});

export const avatar = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flex: 'none',
	width: 32,
	height: 32,
	borderRadius: '50%',
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
	fontSize: 14,
	fontWeight: 600,
});

export const userCell = style({display: 'flex', alignItems: 'center', gap: 10});

export const userInfo = style({display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0});

export const userName = style({fontWeight: 500, lineHeight: 1.2, overflowWrap: 'anywhere'});

export const userMeta = style({
	fontSize: 12,
	color: themeVars.colorSecond,
	overflowWrap: 'anywhere',
});

export const userSummary = style({
	display: 'flex',
	alignItems: 'center',
	gap: 10,
	paddingBottom: 10,
	borderBottom: `1px solid ${themeVars.borderColor}`,
});

export const chips = style({display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6});

export const chip = style({
	display: 'inline-flex',
	alignItems: 'center',
	padding: '2px 8px',
	borderRadius: 999,
	border: `1px solid ${themeVars.borderColor}`,
	background: themeVars.backgroundThird,
	color: themeVars.color,
	fontSize: 12,
	lineHeight: 1.4,
	whiteSpace: 'nowrap',
});

export const chipAdmin = style({
	background: themeVars.hoverAccentBackground,
	color: themeVars.colors.primary,
	borderColor: themeVars.colors.primary,
	fontWeight: 600,
});

export const muted = style({fontSize: 12, color: themeVars.colorSecond});

export const mono = style({
	fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
	fontSize: 13,
});

export const empty = style({
	margin: 0,
	padding: '24px 0',
	textAlign: 'center',
	color: themeVars.colorSecond,
});

export const form = style({display: 'flex', flexDirection: 'column', gap: 12});

export const fieldLabel = style({
	display: 'block',
	marginBottom: 6,
	fontSize: 13,
	color: themeVars.colorSecond,
});

export const fieldError = style({fontSize: 12, color: themeVars.colors.error});

export const hint = style({margin: 0, fontSize: 12, lineHeight: 1.5, color: themeVars.colorSecond});

export const checkList = style({display: 'flex', flexDirection: 'column', gap: 8});

export const checkRow = style({
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	fontSize: 14,
	color: themeVars.color,
	cursor: 'pointer',
});

export const checkbox = style({
	width: 16,
	height: 16,
	margin: 0,
	accentColor: themeVars.colors.primary,
});

export const formActions = style({
	display: 'flex',
	justifyContent: 'flex-end',
	gap: 10,
	marginTop: 4,
});
