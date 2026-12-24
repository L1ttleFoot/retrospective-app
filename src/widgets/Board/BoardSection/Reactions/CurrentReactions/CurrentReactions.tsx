import {CSSProperties} from 'react';

import {Reaction} from '@/src/shared/types/models';

import {UserReaction} from '../../BoardSection.types';
import {useMessageReactions} from '../hooks/useMessageReactions';
import * as styles from './CurrentReactions.css';

type CurrentReactionsProps = {
	messageId: string;
	sectionId: string;
	reactions: UserReaction[];
	color?: string;
};

export const CurrentReactions = ({
	messageId,
	sectionId,
	reactions,
	color,
}: CurrentReactionsProps) => {
	const {mutate} = useMessageReactions(messageId, sectionId);

	const handleClickReaction = (isSelected: boolean, reaction: Reaction) => {
		mutate({isSelected, reaction});
	};

	return (
		<>
			{reactions.map(({name, char, count, isSelected}) => (
				<button
					key={char}
					type="button"
					aria-pressed={isSelected}
					aria-label={count > 1 ? `${name}, ${count}` : name}
					onClick={() => handleClickReaction(isSelected, {name, char})}
					className={styles.currentReactions({selected: isSelected, count: count > 1})}
					style={{'--accent': color} as CSSProperties}
				>
					<div className={styles.reactionValue}>{char}</div>
					{count > 1 && <div className={styles.reactionCount}>{count}</div>}
				</button>
			))}
		</>
	);
};
