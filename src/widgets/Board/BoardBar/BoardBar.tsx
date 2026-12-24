import {useMutation, useQueryClient} from '@tanstack/react-query';
import {EditIcon, FileText, LockKeyholeIcon, LockKeyholeOpenIcon} from 'lucide-react';
import {useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useModal} from '@/hooks/useModal';
import {useAuth} from '@/store/useAuth';
import {toasts} from '@/store/useToasts';
import {AnimatedIcon} from '@/ui/AnimatedIcon';
import {IconButton} from '@/ui/IconButton';

import {EditBoard} from '../../EditBoard';
import {AccountMenu} from '../../SideMenu/AccountMenu';
import {TBoard, lockBoard, unlockBoard} from '../api';
import * as style from './BoardBar.css';

type BoardBarProps = {board: TBoard};

export const BoardBar = ({board}: BoardBarProps) => {
	const {isAuth, userData, logout} = useAuth();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const {open, handleOpen, handleClose} = useModal();
	const queryKey = ['board', board.id];

	const {mutate, isPending} = useMutation({
		mutationFn: async () => {
			const isLocked = board.isLocked;

			await (isLocked ? unlockBoard : lockBoard)(board.id);

			return !isLocked;
		},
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
		onSuccess: (locking) => {
			queryClient.invalidateQueries({queryKey});
			toasts.success(locking ? 'Доска заблокирована' : 'Доска разблокирована');
		},
	});

	const handleLogout = async () => {
		await logout();
		navigate(ROUTES.HOME);
	};

	const visibleName = userData?.displayName?.trim() || userData?.username || '';

	return (
		<>
			<div className={style.boardBar}>
				<h1 className={style.boardTitle}>{board.title}</h1>
				{isAuth && (
					<div className={style.boardControls}>
						{userData?.id === board.ownerId && (
							<>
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
								<IconButton size="small" aria-label="Редактировать" onClick={handleOpen}>
									<EditIcon />
								</IconButton>
							</>
						)}
						<IconButton size="small" aria-label="Документ">
							<FileText />
						</IconButton>
						{userData?.isGuest && (
							<AccountMenu
								name={visibleName}
								isAdmin={false}
								isGuest
								onProfile={() => {}}
								onAdmin={() => {}}
								onLogout={handleLogout}
							/>
						)}
					</div>
				)}
			</div>

			{open && <EditBoard board={board} handleClose={handleClose} />}
		</>
	);
};
