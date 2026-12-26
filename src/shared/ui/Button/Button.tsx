import {type ButtonVariants, buttonRecipe} from './Button.css';

type ButtonProps = ButtonVariants & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({fullWidth, compact, variant, className, ...props}: ButtonProps) => {
	return (
		<button
			className={[buttonRecipe({fullWidth, compact, variant}), className].filter(Boolean).join(' ')}
			{...props}
		/>
	);
};
