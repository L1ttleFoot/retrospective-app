import {SquarePenIcon} from 'lucide-react';

import {IconButton} from '@/ui/IconButton';

type EditMessageProps = {handleClick: (value: boolean) => void};

export const EditMessage = ({handleClick}: EditMessageProps) => {
	return (
		<IconButton
			onClick={() => handleClick(true)}
			size="small"
			color="white"
			aria-label="Редактировать сообщение"
		>
			<SquarePenIcon />
		</IconButton>
	);
};
