import {useMutation, useQueryClient} from '@tanstack/react-query';
import {EditIcon, FileText, LockKeyholeIcon, LockKeyholeOpenIcon} from 'lucide-react';

import {useAuth} from '@/store/useAuth';
import {toasts} from '@/store/useToasts';
import {AnimatedIcon} from '@/ui/AnimatedIcon';
import {IconButton} from '@/ui/IconButton';

import {TBoard, lockBoard, unlockBoard} from '../api';
import * as style from './BoardBar.css';

type BoardBarProps = {board: TBoard};

export const BoardBar = ({board}: BoardBarProps) => {
	const {isAuth, userData} = useAuth();
	const queryClient = useQueryClient();
	const queryKey = ['board', board.id];

	const {mutate, isPending} = useMutation({
		mutationFn: () => (board.isLocked ? unlockBoard : lockBoard)(board.id),
		onMutate: async () => {
			await queryClient.cancelQueries({queryKey});

			const previousData = queryClient.getQueryData<TBoard>(queryKey);

			queryClient.setQueryData<TBoard>(queryKey, (old) =>
				old ? {...old, isLocked: !old.isLocked} : old,
			);

			return {previousData};
		},
		onError: (_err, _vars, context) => {
			if (context?.previousData) queryClient.setQueryData(queryKey, context.previousData);
			toasts.error('Не удалось изменить блокировку доски');
		},
		onSuccess: () => queryClient.invalidateQueries({queryKey}),
	});

	return (
		<div className={style.boardBar}>
			<div className={style.boardTitle}>{board.title}</div>
			{isAuth && (
				<div className={style.boardControls}>
					{userData?.id === board.ownerId && (
						<IconButton
							size="small"
							disabled={isPending}
							aria-label={board.isLocked ? 'Разблокировать' : 'Заблокировать'}
							onClick={() => mutate()}
						>
							<AnimatedIcon iconKey={board.isLocked ? 'locked' : 'unlocked'}>
								{board.isLocked ? <LockKeyholeIcon /> : <LockKeyholeOpenIcon />}
							</AnimatedIcon>
						</IconButton>
					)}
					<IconButton size="small" aria-label="Редактировать">
						<EditIcon />
					</IconButton>
					<IconButton size="small" aria-label="Документ">
						<FileText />
					</IconButton>
				</div>
			)}
		</div>
	);
};
