import {ChangeEvent} from 'react';

import * as style from './Tab.css';

type TabProps = {
	label: string;
	value: string;
	name: string;
	checked: boolean;
	disabled?: boolean;
	onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

export const Tab = ({value, name, checked, disabled, onChange, label}: TabProps) => {
	return (
		<div className={style.tabWrapper}>
			<label className={style.tabLabel({disabled})}>
				<input
					className={style.tabInput}
					type="radio"
					name={name}
					value={value}
					checked={checked}
					onChange={onChange}
					disabled={disabled}
				/>
				<span className={style.tabStyled({checked})}>{<span>{label}</span>}</span>
			</label>
		</div>
	);
};
