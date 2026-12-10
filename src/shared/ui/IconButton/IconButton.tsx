import {Ref} from 'react';

import {sizes} from '@/consts/styles';

import * as Styled from './IconButton.styled';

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
	...props
}: IconButtonType) => {
	return (
		<Styled.IconButton
			$size={size}
			$withTheme={withTheme}
			ref={ref}
			$color={color}
			type={type}
			{...props}
		>
			{children}
		</Styled.IconButton>
	);
};
