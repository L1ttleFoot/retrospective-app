import {keyframes, style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

const dropdownFadeIn = keyframes({
	from: {opacity: 0, transform: 'translateY(-6px)'},
	to: {opacity: 1, transform: 'translateY(0)'},
});

export const templatesList = style({
	display: 'flex',
	flexDirection: 'column',
	width: '100%',
	position: 'relative',
});

export const dropdownTrigger = recipe({
	base: {
		display: 'flex',
		flexDirection: 'row',
		alignItems: 'center',
		padding: '12px 16px',
		borderRadius: 10,
		justifyContent: 'space-between',
		cursor: 'pointer',
		background: themeVars.backgroundFourth,
		border: '2px solid',
		transition: 'border-color 0.2s ease, background-color 0.2s ease',
		selectors: {'&:hover': {background: themeVars.hoverBackground}},
	},
	variants: {
		open: {
			true: {
				borderColor: themeVars.colors.primary,
				selectors: {'&:hover': {borderColor: themeVars.colors.primary}},
			},
			false: {
				borderColor: themeVars.borderColor,
				selectors: {'&:hover': {borderColor: themeVars.hoverBorderColor}},
			},
		},
	},
	defaultVariants: {open: false},
});

export const chevron = recipe({
	base: {display: 'flex', flexShrink: 0, transition: 'transform 0.2s ease'},
	variants: {open: {true: {transform: 'rotate(180deg)'}, false: {transform: 'rotate(0deg)'}}},
	defaultVariants: {open: false},
});

export const dropdownTriggerLabel = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: 10,
	userSelect: 'none',
});

export const dropdownMenu = style({
	position: 'absolute',
	top: 'calc(100% + 8px)',
	zIndex: 10,
	width: '100%',
	maxHeight: 260,
	overflowY: 'auto',
	overflowX: 'hidden',
	padding: 8,
	borderRadius: 12,
	display: 'flex',
	flexDirection: 'column',
	gap: 8,
	background: themeVars.backgroundThird,
	border: `2px solid ${themeVars.borderColor}`,
	boxShadow: themeVars.menuShadow,
	animation: `${dropdownFadeIn} 0.18s cubic-bezier(0.16, 1, 0.3, 1)`,
	userSelect: 'none',
});

export const templateItem = recipe({
	base: {
		padding: '10px 12px',
		width: '100%',
		display: 'flex',
		flexDirection: 'row',
		borderRadius: 8,
		background: themeVars.backgroundFourth,
		cursor: 'pointer',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: 10,
		border: '2px solid',
		transition: 'background-color 0.15s ease, border-color 0.15s ease',
		selectors: {'&:hover': {background: themeVars.hoverBackground}},
	},
	variants: {
		selected: {
			true: {
				borderColor: themeVars.colors.primary,
				selectors: {'&:hover': {borderColor: themeVars.colors.primary}},
			},
			false: {
				borderColor: themeVars.borderColor,
				selectors: {'&:hover': {borderColor: themeVars.hoverBorderColor}},
			},
		},
	},
	defaultVariants: {selected: false},
});

export const templateInfo = style({
	display: 'flex',
	flexDirection: 'column',
	gap: 6,
	minWidth: 0,
	flex: 1,
});

export const templateTitle = style({fontSize: 15, fontWeight: 500, color: themeVars.color});

export const sectionTags = style({display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6});

export const sectionTag = style({
	display: 'inline-flex',
	alignItems: 'center',
	gap: 5,
	padding: '2px 8px',
	borderRadius: 6,
	background: themeVars.backgroundThird,
	border: `1px solid ${themeVars.borderColor}`,
	fontSize: 12,
	color: themeVars.colorSecond,
});

export const sectionDot = style({width: 8, height: 8, borderRadius: '50%', flexShrink: 0});

export const emptyState = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	gap: 6,
	padding: '18px 14px',
	textAlign: 'center',
	borderRadius: 8,
	background: themeVars.backgroundFourth,
	border: `1px solid ${themeVars.borderColor}`,
});

export const emptyIcon = style({display: 'flex', color: themeVars.colorSecond, opacity: 0.7});

export const emptyTitle = style({fontSize: 14, fontWeight: 500, color: themeVars.color});

export const emptySubtitle = style({fontSize: 12, color: themeVars.colorSecond});
