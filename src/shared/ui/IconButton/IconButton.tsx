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
	const baseClass = styles.iconButton({size, withTheme});

	return (
		<button
			ref={ref}
			type={type}
			className={className ? `${baseClass} ${className}` : baseClass}
			style={!withTheme && color ? {...style, color} : style}
			{...props}
		>
			{children}
		</button>
	);
};
