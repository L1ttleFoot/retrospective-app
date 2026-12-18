import {ReactNode, useRef} from 'react';

import {backdropRecipe} from './Backdrop.css';

type BackdropProps = {onClose: () => void; children?: ReactNode; isTransparent?: boolean};

export const Backdrop = ({onClose, children, isTransparent = false}: BackdropProps) => {
	const isMouseDownOnBackdrop = useRef(false);

	const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
		isMouseDownOnBackdrop.current = e.currentTarget === e.target;
	};

	const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
		e.stopPropagation();
		if (isMouseDownOnBackdrop.current && e.currentTarget === e.target) {
			onClose();
		}
		isMouseDownOnBackdrop.current = false;
	};

	return (
		<div
			className={backdropRecipe({isTransparent})}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
		>
			{children}
		</div>
	);
};
