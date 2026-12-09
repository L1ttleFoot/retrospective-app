import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ChangeEvent, useState} from 'react';

import {toasts} from '@/store/useToasts';

import {updateMessage} from '../../api';
import {Message} from '../../BoardSection.types';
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
		onMutate: (variables) => {
			const {messageId} = variables;

			const previousData = queryClient.getQueryData(['messages', sectionId]) as {
				messages: Message[];
			};

			queryClient.setQueryData(['messages', sectionId], (old: {messages: Message[]}) => ({
				messages: old.messages.map((message) =>
					message.id === messageId ? {...message, text: editedText} : message,
				),
			}));

			return {previousData, sectionId};
		},
		onError: (_error, _, context) => {
			queryClient.setQueryData(['messages', context?.sectionId], context?.previousData);
			toasts.error('Не удалось сохранить сообщение');
		},
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: ['messages', sectionId]});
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
			onFocus={(e) => {
				const val = e.target.value;
				e.target.value = '';
				e.target.value = val;
			}}
		/>
	);
};
