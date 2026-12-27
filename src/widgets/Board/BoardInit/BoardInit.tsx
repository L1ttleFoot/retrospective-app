import {LayoutGrid} from 'lucide-react';

import * as style from './BoardInit.css';

export const BoardInit = () => {
	return (
		<div className={style.root}>
			<div className={style.icon} aria-hidden="true">
				<LayoutGrid size={30} />
			</div>
			<h1 className={style.title}>Начните обсуждение</h1>
			<p className={style.subtitle}>Выберите доску в списке слева или создайте новую</p>
			<ol className={style.steps} aria-label="Как это работает">
				<li className={style.step}>
					<span className={style.stepNum} aria-hidden="true">
						1
					</span>
					<span>Создайте доску</span>
				</li>
				<li className={style.step}>
					<span className={style.stepNum} aria-hidden="true">
						2
					</span>
					<span>Добавьте секции</span>
				</li>
				<li className={style.step}>
					<span className={style.stepNum} aria-hidden="true">
						3
					</span>
					<span>Обсуждайте и решайте</span>
				</li>
			</ol>
		</div>
	);
};
