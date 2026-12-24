import {DraggableOnDrag} from '@/ui/DND/Draggable/DraggableOnDrag';

import {Board} from '../../Board.types';
import {Message, Section} from '../BoardSection.types';
import {MessageItem} from './MessageItem';

type MessageListProps = {
	messages: Message[];
	color: Section['color'];
	ownerId: Board['ownerId'];
	isLocked?: boolean;
};

export const MessagesList = ({messages, color, ownerId, isLocked}: MessageListProps) => {
	return (
		<>
			{messages.map((item) => {
				return (
					<DraggableOnDrag dragId={item.id} key={item.id} sourceId={item.sectionId}>
						{(props) => (
							<MessageItem
								{...item}
								{...props}
								color={color}
								ownerId={ownerId}
								isLocked={isLocked}
							/>
						)}
					</DraggableOnDrag>
				);
			})}
		</>
	);
};
