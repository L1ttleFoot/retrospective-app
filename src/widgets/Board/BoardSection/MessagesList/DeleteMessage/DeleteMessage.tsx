import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Trash2} from 'lucide-react';

import {toasts} from '@/store/useToasts';
import {IconButton} from '@/ui/IconButton';

import {deleteMessage} from '../../api';
import {Message, Section} from '../../BoardSection.types';
import {messagesKey, restoreMessages, updateMessages} from '../../messagesCache';

type DeleteMessageProps = {messageId: Message['id']; sectionId: Section['id']; disabled?: boolean};

export const DeleteMessage = ({messageId, sectionId, disabled}: DeleteMessageProps) => {
	const queryClient = useQueryClient();

	const {mutate} = useMutation({
		mutationFn: deleteMessage,
		onMutate: ({messageId}) =>
			updateMessages(queryClient, sectionId, (messages) =>
				messages.filter((message) => message.id !== messageId),
			),
		onError: (_error, _vars, previousData) => {
			restoreMessages(queryClient, sectionId, previousData);
			toasts.error('Не удалось удалить сообщение');
		},
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: messagesKey(sectionId)});
		},
	});

	const handleClick = () => {
		if (!messageId) return;
		mutate({messageId});
	};

	return (
		<IconButton
			onClick={handleClick}
			disabled={disabled}
			size="small"
			color="white"
			aria-label="Удалить сообщение"
		>
			<Trash2 />
		</IconButton>
	);
};
