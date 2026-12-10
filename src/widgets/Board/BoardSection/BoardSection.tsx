import {CirclePlus} from 'lucide-react';
import {useState} from 'react';

import {DroppableOnDrag} from '@/ui/DND/Droppable/DroppableOnDrag';
import {IconButton} from '@/ui/IconButton';

import {AddMessage} from './AddMessage';
import * as style from './BoardSection.css';
import {Section} from './BoardSection.types';
import {MessagesList} from './MessagesList';
import {useMessagesData} from './useMessagesData';

type BoardSectionProps = Section & {isLocked?: boolean};

export const BoardSection = ({title, color, id, isLocked}: BoardSectionProps) => {
	const [showInput, setShowInput] = useState(false);

	const handleShowInput = (value: boolean) => {
		setShowInput(value);
	};

	const {messagesData} = useMessagesData(id);

	return (
		<div className={style.boardSection}>
			<div className={style.boardSectionHeader}>
				{title}
				{!isLocked && (
					<IconButton
						onClick={() => setShowInput(true)}
						size={'small'}
						color={color}
						aria-label="add-message"
					>
						<CirclePlus />
					</IconButton>
				)}
			</div>
			<DroppableOnDrag dropId={id}>
				{({isDraggingOver, ...props}) => (
					<div className={style.boardSectionBody({draggingOver: isDraggingOver})} {...props}>
						<MessagesList messages={messagesData.messages} color={color} />

						{!isLocked && showInput && (
							<AddMessage sectionId={id} handleShowInput={handleShowInput} color={color} />
						)}
					</div>
				)}
			</DroppableOnDrag>
		</div>
	);
};
