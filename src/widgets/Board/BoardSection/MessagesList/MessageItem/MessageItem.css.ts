import {globalStyle, keyframes, style} from '@vanilla-extract/css';
import {recipe} from '@vanilla-extract/recipes';

import {themeVars} from '@/src/theme.css';

const appear = keyframes({
	from: {opacity: 0, transform: 'translateY(10px) scale(0.97)'},
	to: {opacity: 1, transform: 'translateY(0) scale(1)'},
});

export const wrapper = style({
	position: 'relative',
	animation: `${appear} 240ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
	'@media': {'(prefers-reduced-motion: reduce)': {animation: 'none'}},
});

export const item = recipe({
	base: {
		display: 'flex',
		justifyContent: 'space-between',
		position: 'relative',
		minWidth: 150,
		height: 120,
		padding: '10px 40px 10px 10px',
		fontSize: 16,
		flexDirection: 'column',
		borderRadius: 12,
		border: '2px solid var(--accent)',
		background: themeVars.backgroundThird,
		boxShadow: themeVars.boxShadow,
		wordWrap: 'break-word',
		overflowY: 'auto',
	},
	variants: {
		pinned: {true: {background: 'color-mix(in srgb, var(--accent) 35%, transparent)'}},
		dragging: {true: {opacity: 0.6, width: 'clamp(200px,30%, 300px)', display: 'none'}},
		editing: {true: {paddingRight: 10}},
	},
	defaultVariants: {pinned: false, dragging: false, editing: false},
});

export const actionsArea = style({
	position: 'absolute',
	top: 4,
	right: 4,
	bottom: 4,
	width: 32,
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'flex-start',
	gap: 0,
	padding: '4px 0',
	backgroundColor: 'var(--accent)',
	borderRadius: 8,
});

export const actionsTop = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'flex-start',
	flex: 1,
	width: '100%',
	gap: 2,
	minHeight: 0,
});

export const actionsBottom = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	width: '100%',
	gap: 2,
	flexShrink: 0,
});

globalStyle(`${actionsArea} button`, {padding: 2, flexShrink: 0, touchAction: 'none'});

export const actionsDivider = style({
	width: 16,
	height: 1,
	margin: 0,
	background: '#ffffff66',
	flexShrink: 0,
});

export const reactionsArea = style({
	height: 23,
	position: 'absolute',
	bottom: 8,
	left: 12,
	display: 'flex',
	gap: 5,
	alignItems: 'center',
});
