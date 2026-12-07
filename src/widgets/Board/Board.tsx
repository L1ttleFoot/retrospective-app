import {useMutation, useQueryClient} from '@tanstack/react-query';
import {EditIcon, FileText} from 'lucide-react';

import {useAuth} from '@/store/useAuth';
import {DropContext} from '@/ui/DND/DropContext';
import {ErrorState} from '@/ui/ErrorState';
import {IconButton} from '@/ui/IconButton';

import {AddSectionsModal} from '../AddSections';
import * as style from './Board.css';
import {BoardSection} from './BoardSection';
import {updateMessage} from './BoardSection/api';
import {Message} from './BoardSection/BoardSection.types';
import {sortMessages} from './BoardSection/sortMessages';
import {useBoardData} from './useBoardData';
import {useBoardEvents} from './useBoardEvents';
import {useBoardId} from './useBoardId';

export const Board = () => {
	const {sectionsData, isLoading, error} = useBoardData();

	const {isAuth} = useAuth();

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
			<div className={style.emptyBoard}>
				{isAuth
					? 'Выберите обсуждение из списка или создайте новое'
					: 'Для продолжения авторизуйтесь'}
			</div>
		);
	}

	if (error) return <ErrorState error={error} />;

	const sections = sectionsData?.sections ?? [];

	if (!sections.length && !isLoading) {
		return (
			<div className={style.emptyBoard}>
				<div className={style.boardTitle}>{sectionsData?.boardTitle}</div>
				{isAuth && <AddSectionsModal />}
			</div>
		);
	}

	return (
		<DropContext.Provider value={handleDrop}>
			<div className={style.board}>
				<div className={style.boardBar}>
					<div className={style.boardTitle}>{sectionsData.boardTitle}</div>
					{isAuth && (
						<div className={style.boardControls}>
							<IconButton size="small" aria-label="Редактировать">
								<EditIcon />
							</IconButton>
							<IconButton size="small" aria-label="Документ">
								<FileText />
							</IconButton>
						</div>
					)}
				</div>
				<div className={style.sections}>
					{sectionsData.sections.map((section) => (
						<BoardSection key={section.id} {...section} />
					))}
				</div>
			</div>
		</DropContext.Provider>
	);
};
