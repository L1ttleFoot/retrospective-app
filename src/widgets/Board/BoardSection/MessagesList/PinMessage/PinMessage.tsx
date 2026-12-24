import {useMutation, useQueryClient} from '@tanstack/react-query';
import {BookmarkIcon, BookmarkOffIcon} from 'lucide-react';

import {toasts} from '@/store/useToasts';
import {IconButton} from '@/ui/IconButton';

import {pinMessage, unpinMessage} from '../../api';
import {messagesKey, restoreMessages, updateMessages} from '../../messagesCache';
import {sortMessages} from '../../sortMessages';

type PinMessageProps = {
	pinnedAt: Date | null;
	messageId: string;
	sectionId: string;
	disabled?: boolean;
};

export const PinMessage = ({pinnedAt, messageId, sectionId, disabled}: PinMessageProps) => {
	const queryClient = useQueryClient();

	const queryKey = messagesKey(sectionId);

	const {mutate} = useMutation({
		mutationFn: pinnedAt ? unpinMessage : pinMessage,
		onMutate: () =>
			updateMessages(queryClient, sectionId, (messages) =>
				sortMessages(
					messages.map((message) =>
						message.id === messageId
							? {...message, pinnedAt: pinnedAt ? null : new Date()}
							: message,
					),
				),
			),
		onError: (_err, _vars, previousData) => {
			restoreMessages(queryClient, sectionId, previousData);
			toasts.error('Не удалось изменить закрепление сообщения');
		},
		onSettled: () => {
			queryClient.invalidateQueries({queryKey});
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
			aria-label={pinnedAt ? 'Открепить сообщение' : 'Закрепить сообщение'}
		>
			{pinnedAt ? <BookmarkOffIcon /> : <BookmarkIcon />}
		</IconButton>
	);
};
