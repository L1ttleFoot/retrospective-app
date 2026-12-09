import {forwardRef} from 'react';

import * as style from './Input.css';

type InputProps = {error?: boolean} & React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(({error, ...props}, ref) => {
	return (
		<div className={style.inputWrapper}>
			<input id={props.name} ref={ref} className={style.input({error})} {...props} />
		</div>
	);
});
