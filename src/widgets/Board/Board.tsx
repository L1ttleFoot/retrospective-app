import {useMutation, useQueryClient} from '@tanstack/react-query';
import {useLocation} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';
import {DropContext} from '@/ui/DND/DropContext';
import {ErrorState} from '@/ui/ErrorState';
import {LoadingSpiner} from '@/ui/LoadingSpiner';
import {TextLink} from '@/ui/TextLink/TextLink';
import {saveReturnUrl} from '@/utils/returnUrl';

import {AddSectionsModal} from '../AddSections';
import * as style from './Board.css';
import {BoardBar} from './BoardBar';
import {BoardSection} from './BoardSection';
import {updateMessage} from './BoardSection/api';
import {Message} from './BoardSection/BoardSection.types';
import {sortMessages} from './BoardSection/sortMessages';
import {useBoardData} from './hooks/useBoardData';
import {useBoardEvents} from './hooks/useBoardEvents';
import {useBoardId} from './hooks/useBoardId';

export const Board = () => {
	const {boardData, isPending, error} = useBoardData();

	const {isAuth} = useAuth();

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

			const previousTargetData = queryClient.getQueryData(['messages', dto.sectionId]) as {
				messages: Message[];
			};

			const previousSourceData = queryClient.getQueryData(['messages', sourceSectionId]) as {
				messages: Message[];
			};

			queryClient.setQueryData(['messages', sourceSectionId], (old: {messages: Message[]}) => {
				if (!old) return old;
				return {messages: old.messages.filter((message) => message.id !== messageId)};
			});

			queryClient.setQueryData(['messages', dto.sectionId], (old: {messages: Message[]}) => {
				const message = previousSourceData?.messages.find((message) => message.id === messageId);
				if (!message) return old;
				const movingMessage = {
					...message,
					sectionId: dto.sectionId ?? message.sectionId,
					updatedAt: new Date(),
					waiting: true,
				};
				return {messages: sortMessages([...(old?.messages ?? []), movingMessage])};
			});

			return {previousSourceData, previousTargetData, sourceSectionId, sectionId: dto.sectionId};
		},
		onError: (_error, _variables, context) => {
			if (!context) return;

			queryClient.setQueryData(['messages', context.sourceSectionId], context.previousSourceData);
			queryClient.setQueryData(
				['messages', context.sectionId],
				context.previousTargetData ?? {messages: []},
			);
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({queryKey: ['messages', variables.sourceSectionId]});
			queryClient.invalidateQueries({queryKey: ['messages', variables.dto.sectionId]});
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
						{isAuth
							? 'Выберите доску из списка слева или создайте новую.'
							: 'Чтобы создавать доски, войдите в аккаунт.'}
					</p>
					{!isAuth && (
						<TextLink to={ROUTES.LOGIN} onClick={handleLogin}>
							Войти
						</TextLink>
					)}
				</div>
			</div>
		);
	}

	if (error)
		return (
			<div className={style.board}>
				<ErrorState error={error} />
			</div>
		);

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
				<div className={style.emptyState}>{isAuth && <AddSectionsModal />}</div>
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
