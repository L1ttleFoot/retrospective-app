import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ChangeEvent, FormEvent, useState} from 'react';
import {createSearchParams, useNavigate} from 'react-router-dom';

import {useAuth} from '@/store/useAuth';
import {Box} from '@/ui/Box';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {capitalize} from '@/utils/capitalize';

import {createBoard} from '../api';

export const CreateBoard = ({autoFocus = false}: {autoFocus?: boolean}) => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const {userData} = useAuth();

	const [title, setTitle] = useState('');
	const [isError, setIsError] = useState(false);

	const {mutate: mutateBoards} = useMutation({
		mutationFn: createBoard,
		onSuccess: ({id}) => {
			setTitle('');
			navigate({pathname: '/', search: createSearchParams({id: id ?? ''}).toString()});
			queryClient.invalidateQueries({queryKey: ['boards']});
		},
	});

	const handleCreate = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const trimmed = title.trim();
		if (!trimmed) {
			setIsError(true);
			return;
		}
		mutateBoards({title: trimmed, ownerId: userData?.id || ''});
	};

	const handlerChange = (e: ChangeEvent<HTMLInputElement>) => {
		setIsError(false);
		setTitle(capitalize(e.target.value));
	};

	return (
		<form onSubmit={handleCreate}>
			<Box m={'0 0 10px 0'}>
				<Input
					id="board-title"
					name="boardTitle"
					aria-label="Название доски"
					placeholder="Название доски"
					autoComplete="off"
					value={title}
					onChange={(e) => handlerChange(e)}
					error={isError}
					errorText={isError ? 'Введите название доски' : undefined}
					autoFocus={autoFocus}
				/>
			</Box>
			<Button type="submit" fullWidth>
				Создать доску
			</Button>
		</form>
	);
};
