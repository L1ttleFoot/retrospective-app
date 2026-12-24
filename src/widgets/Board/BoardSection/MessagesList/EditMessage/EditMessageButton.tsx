import {SquarePenIcon} from 'lucide-react';

import {IconButton} from '@/ui/IconButton';

type EditMessageProps = {handleClick: (value: boolean) => void; disabled?: boolean};

export const EditMessage = ({handleClick, disabled}: EditMessageProps) => {
	return (
		<IconButton
			onClick={() => handleClick(true)}
			disabled={disabled}
			size="small"
			color="white"
			aria-label="Редактировать сообщение"
		>
			<SquarePenIcon />
		</IconButton>
	);
};
