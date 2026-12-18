import {useMutation, useQueryClient} from '@tanstack/react-query';
import {useLocation} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {Settings} from '@/src/widgets/Settings';
import {useAuth} from '@/store/useAuth';
import {DropContext} from '@/ui/DND/DropContext';
import {ErrorState} from '@/ui/ErrorState';
import {LoadingSpiner} from '@/ui/LoadingSpiner';
import {TextLink} from '@/ui/TextLink/TextLink';
import {saveReturnUrl} from '@/utils/returnUrl';

import {AddSectionsModal} from '../AddSections';
import {GuestAuth} from '../GuestAuth';
import * as style from './Board.css';
import {BoardBar} from './BoardBar';
import {BoardSection} from './BoardSection';
import {updateMessage} from './BoardSection/api';
import {
	MessagesData,
	messagesKey,
	restoreMessages,
	updateMessages,
} from './BoardSection/messagesCache';
import {sortMessages} from './BoardSection/sortMessages';
import {useBoardData} from './hooks/useBoardData';
import {useBoardEvents} from './hooks/useBoardEvents';
import {useBoardId} from './hooks/useBoardId';

export const Board = () => {
	const {boardData, isPending, error, refetch} = useBoardData();

	const {isAuth, userData} = useAuth();

	const location = useLocation();

	const handleLogin = () => saveReturnUrl(location.pathname, location.search);

	const currentBoardId = useBoardId();

	useBoardEvents(currentBoardId);

	const queryClient = useQueryClient();

	const {mutate} = useMutation({
		mutationKey: ['messages'],
		mutationFn: updateMessage,
		onMutate: async (variables) => {
			const {messageId, dto, sourceSectionId} = variables;
			const sourceId = sourceSectionId ?? '';
			const targetId = dto.sectionId;

			const message = queryClient
				.getQueryData<MessagesData>(messagesKey(sourceId))
				?.messages.find((item) => item.id === messageId);

			const previousSource = updateMessages(queryClient, sourceId, (messages) =>
				messages.filter((item) => item.id !== messageId),
			);

			const previousTarget =
				message && targetId
					? updateMessages(queryClient, targetId, (messages) =>
							sortMessages([...messages, {...message, sectionId: targetId, updatedAt: new Date()}]),
						)
					: undefined;

			return {previousSource, previousTarget, sourceId, targetId};
		},
		onError: (_error, _variables, context) => {
			if (!context) return;

			restoreMessages(queryClient, context.sourceId, context.previousSource);
			if (context.targetId) {
				restoreMessages(queryClient, context.targetId, context.previousTarget);
			}
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({queryKey: messagesKey(variables.sourceSectionId ?? '')});
			if (variables.dto.sectionId) {
				queryClient.invalidateQueries({queryKey: messagesKey(variables.dto.sectionId)});
			}
		},
	});

	const handleDrop = (messageId: string, targetSectionId: string, sourceSectionId: string) => {
		if (sourceSectionId === targetSectionId) return;

		mutate({messageId, dto: {sectionId: targetSectionId}, sourceSectionId});
	};

	if (!currentBoardId) {
		return (
			<div className={style.board}>
				<div className={style.emptyState}>
					<p className={style.emptyText}>
						{isAuth && !userData?.isGuest
							? 'Выберите доску из списка слева или создайте новую.'
							: 'Чтобы создавать доски, войдите в аккаунт.'}
					</p>
					{(!isAuth || userData?.isGuest) && (
						<>
							<TextLink to={ROUTES.LOGIN} onClick={handleLogin}>
								Войти
							</TextLink>
							<Settings />
						</>
					)}
				</div>
			</div>
		);
	}

	if (!isAuth) {
		return (
			<div className={style.board}>
				<GuestAuth />
			</div>
		);
	}

	if (error) {
		return (
			<div className={style.board}>
				<ErrorState error={error} onRetry={refetch} />
			</div>
		);
	}

	if (isPending) {
		return (
			<div className={style.board}>
				<LoadingSpiner text="Загружаем доску" />
			</div>
		);
	}

	if (!boardData) return null;

	const sections = boardData.sections;

	if (!sections.length) {
		return (
			<div className={style.board}>
				<BoardBar board={boardData} />
				<div className={style.emptyState}>
					{isAuth && !userData?.isGuest && <AddSectionsModal />}
				</div>
			</div>
		);
	}

	return (
		<DropContext.Provider value={handleDrop}>
			<div className={style.board}>
				<BoardBar board={boardData} />
				<div className={style.sections}>
					{sections.map((section) => (
						<BoardSection key={section.id} {...section} isLocked={boardData.isLocked} />
					))}
				</div>
			</div>
		</DropContext.Provider>
	);
};
