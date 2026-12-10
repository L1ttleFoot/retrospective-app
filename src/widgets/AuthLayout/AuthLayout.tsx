import {ReactNode} from 'react';

import {Settings} from '@/src/widgets/AppBar/components/Settings';

import * as style from './AuthLayout.css';

const PREVIEW = [
	{
		title: 'Идеи',
		color: '#52b788',
		cards: [
			{text: 'Поиск по доскам', reaction: '👍 3'},
			{text: 'Фидбек от клиентов'},
			{text: 'Короткие демо'},
		],
	},
	{
		title: 'Вопросы',
		color: '#e85d04',
		cards: [
			{text: 'Как ускорить ревью?'},
			{text: 'Кто ведёт релиз?', reaction: '🔥 2'},
			{text: 'Где хранить заметки?'},
		],
	},
	{
		title: 'Решения',
		color: '#0096c7',
		cards: [
			{text: 'Созвон по средам'},
			{text: 'Дежурный по релизу'},
			{text: 'Демо раз в две недели'},
		],
	},
];

const Mark = () => (
	<span className={style.mark} aria-hidden="true">
		<i className={[style.markSquare, style.markRed].join(' ')} />
		<i className={[style.markSquare, style.markBlue].join(' ')} />
		<i className={[style.markSquare, style.markGreen].join(' ')} />
	</span>
);

export const AuthLayout = ({children}: {children: ReactNode}) => {
	return (
		<div className={style.app}>
			<aside className={style.brand}>
				<div className={style.header}>
					<div className={style.wordmark}>
						<Mark />
						Retro
					</div>
					<p className={style.tagline}>Обсуждайте идеи и фиксируйте решения</p>
				</div>

				<div className={style.boardPreview} aria-hidden="true">
					{PREVIEW.map((section) => (
						<div key={section.title} className={style.column}>
							<div className={style.columnTitle}>{section.title}</div>
							{section.cards.map((card) => (
								<div key={card.text} className={style.card} style={{borderColor: section.color}}>
									{card.text}
									{card.reaction && <span className={style.chip}>{card.reaction}</span>}
								</div>
							))}
						</div>
					))}
				</div>
			</aside>

			<main className={style.auth}>
				<div className={style.settings}>
					<Settings />
				</div>

				<div className={style.mobileBrand}>
					<Mark />
					Retro
				</div>

				<div className={style.inner}>{children}</div>
			</main>
		</div>
	);
};
