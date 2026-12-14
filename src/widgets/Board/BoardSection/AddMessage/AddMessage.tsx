import {useMutation, useQueryClient} from '@tanstack/react-query';
import {CSSProperties, ChangeEvent, useState} from 'react';

import {toasts} from '@/store/useToasts';

import {createMessage} from '../api';
import {Message} from '../BoardSection.types';
import {messagesKey, restoreMessages, updateMessages} from '../messagesCache';
import * as styles from './AddMessage.css';

type AddItemType = {sectionId: string; handleShowInput: (value: boolean) => void; color: string};

export const AddMessage = ({sectionId, handleShowInput, color}: AddItemType) => {
	const queryClient = useQueryClient();

	const [text, setText] = useState('');

	const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
		setText(e.target.value);
	};

	const {mutate} = useMutation({
		mutationFn: createMessage,
		onMutate: (variables) => {
			const {text, sectionId} = variables;

			const tempMessage: Message = {
				id: 'tempId',
				sectionId,
				text,
				color,
				pinnedAt: null,
				reactions: [],
				createdAt: new Date(),
				updatedAt: new Date(),
				authorId: '',
				ownerId: '',
			};

			const previousData = updateMessages(queryClient, sectionId, (messages) => [
				...messages,
				tempMessage,
			]);

			return {previousData, sectionId};
		},
		onError: (_err, _vars, ctx) => {
			if (ctx) restoreMessages(queryClient, ctx.sectionId, ctx.previousData);
			toasts.error('Произошла ошибка');
		},
		onSuccess: () => {
			setText('');
			queryClient.invalidateQueries({queryKey: messagesKey(sectionId)});
		},
	});

	const handleEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === 'Enter') {
			if (!text.trim()) {
				handleShowInput(false);
				return;
			}
			mutate({text, sectionId});
			handleShowInput(false);
		}
		if (e.key === 'Escape') {
			handleShowInput(false);
			setText('');
		}
	};

	const handleBlur = () => {
		if (!text.trim()) {
			handleShowInput(false);
			return;
		}

		mutate({text, sectionId});
		handleShowInput(false);
	};

	return (
		<div className={styles.wrapper} style={{'--accent': color} as CSSProperties}>
			<textarea
				className={styles.input}
				autoFocus
				value={text}
				onChange={handleChange}
				onBlur={handleBlur}
				onKeyDown={handleEnter}
				aria-label="add message text-area"
			/>
		</div>
	);
};
