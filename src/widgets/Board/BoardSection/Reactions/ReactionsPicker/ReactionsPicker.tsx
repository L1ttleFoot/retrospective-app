import {autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';
import {SmilePlus} from 'lucide-react';

import {useModal} from '@/src/shared/hooks/useModal';
import {Reaction} from '@/src/shared/types/models';
import {Backdrop} from '@/ui/Backdrop';
import {IconButton} from '@/ui/IconButton';
import {Portal} from '@/ui/Portal';
import {ReactionItem} from '@/ui/ReactionItem';

import {UserReaction} from '../../BoardSection.types';
import {useMessageReactions} from '../hooks/useMessageReactions';
import * as style from './ReactionsPicker.css';

type ReactionPickerProps = {
	messageId: string;
	sectionId: string;
	enabledReactions: readonly Reaction[];
	reactions: UserReaction[];
};

export const ReactionsPicker = ({
	messageId,
	sectionId,
	enabledReactions,
	reactions,
}: ReactionPickerProps) => {
	const {open, toggleOpen, handleClose} = useModal();

	const {refs, strategy, x, y} = useFloating({
		open,
		placement: 'bottom',
		middleware: [offset({mainAxis: 15, crossAxis: 35}), flip({padding: 10}), shift({padding: 10})],
		whileElementsMounted: autoUpdate,
	});

	const {mutate} = useMessageReactions(messageId, sectionId);

	const handleSelectReaction = (reaction: Reaction) => {
		const isSelected = reactions.some((r) => r.name === reaction.name && r.isSelected);

		mutate({reaction, isSelected});
		handleClose();
	};

	return (
		<>
			<IconButton
				size="verySmall"
				onClick={toggleOpen}
				ref={refs.setReference}
				withTheme
				aria-label="Реакции"
			>
				<SmilePlus />
			</IconButton>

			{open && (
				<Portal>
					<Backdrop onClose={handleClose} isTransparent>
						<div
							className={style.reactions}
							ref={refs.setFloating}
							style={{position: strategy, top: y ?? 0, left: x ?? 0}}
						>
							{enabledReactions.map((reaction: Reaction) => (
								<ReactionItem
									key={reaction.name}
									label={reaction.name}
									reaction={reaction.char}
									onClick={() => handleSelectReaction(reaction)}
								/>
							))}
						</div>
					</Backdrop>
				</Portal>
			)}
		</>
	);
};
