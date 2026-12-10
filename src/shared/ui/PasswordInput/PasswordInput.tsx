import {Eye, EyeOff} from 'lucide-react';
import {useState} from 'react';

import {IconButton} from '@/ui/IconButton';
import {Input, InputProps} from '@/ui/Input';

export const PasswordInput = (props: Omit<InputProps, 'type' | 'rightSlot'>) => {
	const [shown, setShown] = useState(false);

	return (
		<Input
			{...props}
			type={shown ? 'text' : 'password'}
			rightSlot={
				<IconButton
					size="verySmall"
					withTheme
					aria-label={shown ? 'Скрыть пароль' : 'Показать пароль'}
					aria-pressed={shown}
					onClick={() => setShown((value) => !value)}
				>
					{shown ? <EyeOff /> : <Eye />}
				</IconButton>
			}
		/>
	);
};
