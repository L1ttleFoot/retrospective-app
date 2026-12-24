import {ReactNode, forwardRef} from 'react';

import * as style from './Input.css';

export type InputProps = {
	error?: boolean;
	errorText?: string;
	label?: string;
	rightSlot?: ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
	({error, errorText, label, rightSlot, ...props}, ref) => {
		const {'aria-describedby': describedBy} = props;
		const id = props.id ?? props.name;
		const errorId = id ? `${id}-error` : undefined;

		return (
			<div className={style.inputWrapper}>
				{label && (
					<label
						className={props.required ? `${style.label} ${style.requiredLabel}` : style.label}
						htmlFor={id}
					>
						{label}
					</label>
				)}
				<div className={style.control}>
					<input
						ref={ref}
						className={style.input({error, withAddon: !!rightSlot})}
						{...props}
						id={id}
						aria-invalid={error || undefined}
						aria-describedby={
							[describedBy, errorText ? errorId : undefined].filter(Boolean).join(' ') || undefined
						}
					/>
					{rightSlot && <span className={style.rightSlot}>{rightSlot}</span>}
				</div>
				{errorText && (
					<span className={style.errorText} id={errorId}>
						{errorText}
					</span>
				)}
			</div>
		);
	},
);
