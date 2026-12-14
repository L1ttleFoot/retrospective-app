import {Placement, autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';

import {useModal} from '@/hooks/useModal';
import {Backdrop} from '@/ui/Backdrop';

import {colorsList} from './ColorPicker.consts';
import * as styles from './ColorPicker.css';

type ColorPickerProps = {
	currentColor: string;
	index: number;
	setColor: (index: number, color: string) => void;
	label?: string;
};

export const ColorPicker = ({currentColor, setColor, index, label}: ColorPickerProps) => {
	const {open, toggleOpen, handleClose} = useModal();

	const {refs, strategy, x, y} = useFloating({
		placement: 'bottom-start' as Placement,
		middleware: [offset({mainAxis: 8, crossAxis: -10}), flip(), shift({padding: 8})],

		whileElementsMounted: autoUpdate,
	});

	const onClickHandler = (index: number, color: string) => {
		setColor(index, color);
		handleClose();
	};

	return (
		<>
			<button
				type="button"
				aria-label={label ?? 'Изменить цвет'}
				className={styles.colorPicker}
				style={{backgroundColor: currentColor || colorsList.gray}}
				onClick={toggleOpen}
				ref={refs.setReference}
			/>

			{open && (
				<Backdrop onClose={handleClose} isTransparent>
					<div
						className={styles.colors}
						ref={refs.setFloating}
						style={{position: strategy, top: y ?? 0, left: x ?? 0, zIndex: 9999}}
					>
						{Object.values(colorsList).map((color) => (
							<button
								type="button"
								key={color}
								aria-label={`Цвет ${color}`}
								className={styles.color}
								style={{backgroundColor: color}}
								data-selected={color === currentColor}
								onClick={() => onClickHandler(index, color)}
							/>
						))}
					</div>
				</Backdrop>
			)}
		</>
	);
};
