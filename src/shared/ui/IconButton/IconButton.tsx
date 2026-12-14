import {Ref} from 'react';

import {sizes} from '@/consts/styles';

import * as styles from './IconButton.css';

type IconButtonType = {
	size?: keyof typeof sizes;
	withTheme?: boolean;
	color?: string;
	ref?: Ref<HTMLButtonElement>;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const IconButton = ({
	children,
	size = 'medium',
	withTheme = false,
	color,
	ref,
	type = 'button',
	className,
	style,
	...props
}: IconButtonType) => {
	return (
		<button
			ref={ref}
			type={type}
			className={[styles.iconButton({size, withTheme}), className].filter(Boolean).join(' ')}
			style={!withTheme && color ? {...style, color} : style}
			{...props}
		>
			{children}
		</button>
	);
};
