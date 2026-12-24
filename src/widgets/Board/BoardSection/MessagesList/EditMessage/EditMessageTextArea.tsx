import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ChangeEvent, useState} from 'react';

import {toasts} from '@/store/useToasts';

import {updateMessage} from '../../api';
import {Message} from '../../BoardSection.types';
import {messagesKey, restoreMessages, updateMessages} from '../../messagesCache';
import * as style from './EditMessage.css';

type EditMessageTextAreaProps = {
	text: Message['text'];
	sectionId: Message['sectionId'];
	messageId: Message['id'];
	handleEditField: (value: boolean) => void;
};

export const EditMessageTextArea = ({
	text,
	sectionId,
	messageId,
	handleEditField,
}: EditMessageTextAreaProps) => {
	const [editedText, setEditedText] = useState(text);

	const queryClient = useQueryClient();

	const {mutate} = useMutation({
		mutationFn: updateMessage,
		onMutate: (variables) =>
			updateMessages(queryClient, sectionId, (messages) =>
				messages.map((message) =>
					message.id === variables.messageId ? {...message, text: editedText} : message,
				),
			),
		onError: (_error, _vars, previousData) => {
			restoreMessages(queryClient, sectionId, previousData);
			toasts.error('Не удалось сохранить сообщение');
		},
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: messagesKey(sectionId)});
		},
	});

	const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
		setEditedText(e.target.value);
	};

	const sendMessage = async () => {
		if (!editedText.trim() || editedText === text) {
			setEditedText(text);
			handleEditField(false);
			return;
		}

		mutate({dto: {text: editedText}, messageId});
		handleEditField(false);
	};

	const handleEnter = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') sendMessage();
	};

	const handleBlur = () => sendMessage();

	return (
		<textarea
			className={style.textArea}
			autoFocus
			value={editedText}
			onChange={handleChange}
			onBlur={handleBlur}
			onKeyDown={handleEnter}
			aria-label="Редактировать сообщение"
			onFocus={(e) => {
				const val = e.target.value;
				e.target.value = '';
				e.target.value = val;
			}}
		/>
	);
};
