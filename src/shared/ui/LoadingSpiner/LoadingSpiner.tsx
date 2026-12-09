import * as style from './LoadingSpiner.css';

export const LoadingSpiner = ({text = 'Загружаем…'}) => (
	<div className={style.wrapper} role="status" aria-live="polite">
		<div className={style.stack}>
			<span className={`${style.card} ${style.cardPrimary}`} />
			<span className={`${style.card} ${style.cardError}`} />
			<span className={`${style.card} ${style.cardSecondary}`} />
		</div>
		<span className={style.caption}>{text}</span>
	</div>
);
