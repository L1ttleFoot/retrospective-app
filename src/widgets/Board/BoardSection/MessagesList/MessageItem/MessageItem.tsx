import {GripIcon} from 'lucide-react';
import {CSSProperties, useState} from 'react';

import {Board} from '@/src/widgets/Board/Board.types';
import {useAuth} from '@/store/useAuth';
import {DraggableChildrenProps} from '@/ui/DND/Draggable/DraggableOnDrag';
import {IconButton} from '@/ui/IconButton';
import {Action, can} from '@/utils/can';

import {Message, Section} from '../../BoardSection.types';
import {CurrentReactions} from '../../Reactions/CurrentReactions';
import {ReactionsPicker} from '../../Reactions/ReactionsPicker';
import {useReactionsData} from '../../useReactionsData';
import {DeleteMessage} from './../DeleteMessage';
import {EditMessage, EditMessageTextArea} from '../EditMessage';
import {PinMessage} from '../PinMessage';
import * as styles from './MessageItem.css';

export type BoardSection = {
	id: Message['id'];
	sectionId: Section['id'];
	text: Message['text'];
	color: Message['color'];
	pinnedAt: Message['pinnedAt'];
	isBeingDragged?: boolean;
	reactions: Message['reactions'];
	authorId: Message['authorId'];
	ownerId: Board['ownerId'];
	isLocked?: boolean;
} & DraggableChildrenProps;

type PermissionsArgs = {
	userId?: string;
	ownerId: string;
	authorId: string;
	isRealMessage: boolean;
	isLocked: boolean;
};

const getPermissions = ({userId, ownerId, authorId, isRealMessage, isLocked}: PermissionsArgs) => {
	const ctx = {userId, ownerId, authorId};
	const isActionDisabled = isLocked && userId !== ownerId;
	const allow = (action: Action) => isRealMessage && can(action, ctx);

	return {
		isActionDisabled,
		canMove: allow('message.move'),
		canEdit: allow('message.edit'),
		canDelete: allow('message.delete'),
		canPin: allow('message.pin'),
		canReact: isRealMessage && can('message.react', ctx),
	};
};

export const MessageItem = (props: BoardSection) => {
	const {
		id,
		text,
		color,
		pinnedAt,
		sectionId,
		authorId,
		ownerId,
		isLocked = false,
		isBeingDragged,
		ref,
		onDragStart,
		onPointerDown,
		reactions,
	} = props;

	const {userData} = useAuth();
	const {reactions: availableReactions} = useReactionsData();

	const [isEdit, setIsEdit] = useState(false);
	const [isDraggable, setIsDraggable] = useState(false);

	const handleEditField = (value: boolean) => {
		setIsEdit(value);
	};

	const accent = {'--accent': color} as CSSProperties;

	if (isEdit) {
		return (
			<div className={styles.item({editing: true})} style={accent}>
				<EditMessageTextArea
					text={text}
					handleEditField={handleEditField}
					messageId={id}
					sectionId={sectionId}
				/>
			</div>
		);
	}

	const isPinned = Boolean(pinnedAt);

	const {isActionDisabled, canMove, canEdit, canDelete, canPin, canReact} = getPermissions({
		userId: userData?.id,
		ownerId,
		authorId,
		isRealMessage: id !== 'tempId',
		isLocked,
	});
	const hasActions = canMove || canEdit || canDelete || canPin;

	return (
		<div
			ref={ref}
			draggable={canMove && isDraggable && !isActionDisabled}
			onDragStart={onDragStart}
			className={styles.wrapper}
			style={accent}
		>
			<div className={styles.item({pinned: isPinned, dragging: isBeingDragged})}>
				<div>{text}</div>
			</div>

			{hasActions && (
				<div className={styles.actionsArea}>
					<div className={styles.actionsTop}>
						{canMove && (
							<IconButton
								disabled={isActionDisabled}
								onPointerDown={isActionDisabled ? undefined : onPointerDown}
								onMouseEnter={isActionDisabled ? undefined : () => setIsDraggable(true)}
								onMouseLeave={isActionDisabled ? undefined : () => setIsDraggable(false)}
								size="small"
								color="white"
								aria-label="Перетащить сообщение"
							>
								<GripIcon />
							</IconButton>
						)}

						{canEdit && <EditMessage handleClick={handleEditField} disabled={isActionDisabled} />}
						{canPin && (
							<PinMessage
								pinnedAt={pinnedAt}
								messageId={id}
								sectionId={sectionId}
								disabled={isActionDisabled}
							/>
						)}
					</div>

					<div className={styles.actionsBottom}>
						{canEdit && canDelete && (
							<div
								className={styles.actionsDivider}
								aria-hidden="true"
								data-testid="actions-separator"
							/>
						)}
						{canDelete && (
							<DeleteMessage messageId={id} sectionId={sectionId} disabled={isActionDisabled} />
						)}
					</div>
				</div>
			)}

			<div className={styles.reactionsArea}>
				{canReact && availableReactions?.length ? (
					<ReactionsPicker
						reactions={reactions}
						messageId={id}
						sectionId={sectionId}
						enabledReactions={availableReactions}
					/>
				) : null}
				<CurrentReactions
					reactions={reactions}
					color={color}
					messageId={id}
					sectionId={sectionId}
				/>
			</div>
		</div>
	);
};
