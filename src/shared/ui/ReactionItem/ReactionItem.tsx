import * as style from './ReactionItem.css';

type ReactionItemProps = {label?: string; reaction: string; onClick?: () => void};

export const ReactionItem = (props: ReactionItemProps) => (
	<span
		className={`${style.reactionItem} reaction`}
		role="img"
		aria-label={props.label || undefined}
		aria-hidden={!props.label}
		onClick={props.onClick}
	>
		{props.reaction}
	</span>
);
