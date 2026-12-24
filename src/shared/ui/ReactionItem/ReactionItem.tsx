import * as style from './ReactionItem.css';

type ReactionItemProps = {label?: string; reaction: string; onClick?: () => void};

export const ReactionItem = (props: ReactionItemProps) => (
	<button
		type="button"
		className={`${style.reactionItem} reaction`}
		aria-label={props.label}
		title={props.label}
		onClick={props.onClick}
	>
		{props.reaction}
	</button>
);
