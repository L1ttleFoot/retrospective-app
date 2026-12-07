import {ComponentPropsWithoutRef} from 'react';

import * as style from './ToggleButton.css';

type ToggleButtonProps = {value: boolean; onToggle: () => void} & Omit<
	ComponentPropsWithoutRef<'button'>,
	'value' | 'onClick'
>;

export const ToggleButton = ({value, onToggle, ...rest}: ToggleButtonProps) => {
	return (
		<button type="button" className={style.toggleButton({value})} onClick={onToggle} {...rest} />
	);
};
