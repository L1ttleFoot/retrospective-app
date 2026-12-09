import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Trash2} from 'lucide-react';

import {toasts} from '@/store/useToasts';
import {IconButton} from '@/ui/IconButton';

import {deleteMessage} from '../../api';
import {Message, Section} from '../../BoardSection.types';

type DeleteMessageProps = {messageId: Message['id']; sectionId: Section['id']};

export const DeleteMessage = ({messageId, sectionId}: DeleteMessageProps) => {
	const queryClient = useQueryClient();

	const {mutate} = useMutation({
		mutationFn: deleteMessage,
		onMutate: (variables) => {
			const {messageId} = variables;

			const previousData = queryClient.getQueryData(['messages', sectionId]) as {
				messages: Message[];
			};

			queryClient.setQueryData(['messages', sectionId], (old: {messages: Message[]}) => ({
				messages: old.messages.filter((message) => message.id !== messageId),
			}));

			return {previousData, sectionId};
		},
		onError: (_error, _, context) => {
			queryClient.setQueryData(['messages', context?.sectionId], context?.previousData);
			toasts.error('Не удалось удалить сообщение');
		},
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: ['messages', sectionId]});
		},
	});

	const handleClick = () => {
		if (!messageId) return;
		mutate({messageId});
	};

	return (
		<IconButton onClick={handleClick} size="verySmall" color="white" aria-label="delete message">
			<Trash2 />
		</IconButton>
	);
};
