import React from 'react';
import {Link} from 'react-router-dom';

import * as style from './TextLink.css';

type TextLinkProps = {to: string; children: React.ReactNode; onClick?: () => void};

export const TextLink = ({to, children, onClick}: TextLinkProps) => {
	return (
		<Link className={style.textLink} to={to} onClick={onClick}>
			{children}
		</Link>
	);
};
