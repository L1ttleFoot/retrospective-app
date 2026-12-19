import {GripIcon} from 'lucide-react';
import {CSSProperties, useState} from 'react';

import {Board} from '@/src/widgets/Board/Board.types';
import {useAuth} from '@/store/useAuth';
import {DraggableChildrenProps} from '@/ui/DND/Draggable/DraggableOnDrag';
import {IconButton} from '@/ui/IconButton';
import {can} from '@/utils/can';

import {Message, Section} from '../../BoardSection.types';
import {CurrentReactions} from '../../Reactions/CurrentReactions';
import {ReactionsPicker} from '../../Reactions/ReactionsPicker';
import {reactionList} from '../../Reactions/ReactionsPicker/ReactionsPicker.consts';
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
} & DraggableChildrenProps;

export const MessageItem = (props: BoardSection) => {
	const {
		id,
		text,
		color,
		pinnedAt,
		sectionId,
		authorId,
		ownerId,
		isBeingDragged,
		ref,
		onDragStart,
		onPointerDown,
		reactions,
	} = props;

	const {userData} = useAuth();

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

	const ctx = {userId: userData?.id, ownerId, authorId};
	const isRealMessage = id !== 'tempId';
	const canMove = isRealMessage && can('message.move', ctx);
	const canEdit = isRealMessage && can('message.edit', ctx);
	const canDelete = isRealMessage && can('message.delete', ctx);
	const canPin = isRealMessage && can('message.pin', ctx);
	const canReact = isRealMessage && can('message.react', ctx);
	const hasActions = canMove || canEdit || canDelete || canPin;

	return (
		<div
			ref={ref}
			draggable={canMove && isDraggable}
			onDragStart={onDragStart}
			className={styles.wrapper}
			style={accent}
		>
			<div className={styles.item({pinned: isPinned, dragging: isBeingDragged})}>
				<div>{text}</div>
			</div>

			{hasActions && (
				<div className={styles.actionsArea} aria-label="actions area">
					<div className={styles.actionsTop}>
						{canMove && (
							<IconButton
								onPointerDown={onPointerDown}
								onMouseEnter={() => setIsDraggable(true)}
								onMouseLeave={() => setIsDraggable(false)}
								size="small"
								color="white"
							>
								<GripIcon />
							</IconButton>
						)}

						{canEdit && <EditMessage handleClick={handleEditField} />}
						{canPin && <PinMessage pinnedAt={pinnedAt} messageId={id} sectionId={sectionId} />}
					</div>

					<div className={styles.actionsBottom}>
						{canEdit && canDelete && (
							<div
								className={styles.actionsDivider}
								aria-hidden="true"
								data-testid="actions-separator"
							/>
						)}
						{canDelete && <DeleteMessage messageId={id} sectionId={sectionId} />}
					</div>
				</div>
			)}

			<div className={styles.reactionsArea}>
				{canReact && (
					<ReactionsPicker
						reactions={reactions}
						messageId={id}
						sectionId={sectionId}
						enabledReactions={reactionList}
					/>
				)}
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
