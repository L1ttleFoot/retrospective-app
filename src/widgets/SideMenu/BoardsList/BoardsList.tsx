import {AnimatePresence} from 'motion/react';
import {createSearchParams, useNavigate} from 'react-router-dom';

import {useBoardId} from '../../Board/hooks/useBoardId';
import {BoardsItem} from './BoardsItem';
import * as styles from './BoardsList.css';
import {useBoardsData} from './useBoardsData';

export const BoardsList = ({collapsed = false}: {collapsed?: boolean}) => {
	const {boardsData} = useBoardsData();

	const navigate = useNavigate();

	const currentBoardId = useBoardId();

	const setCurrent = (id: string) => {
		if (currentBoardId === id) return;

		navigate({pathname: '/', search: createSearchParams({id: id ?? ''}).toString()});
	};

	return (
		<nav className={styles.boardsList} aria-label="Доски">
			<AnimatePresence>
				{(boardsData?.boards ?? []).map((item, index) => (
					<BoardsItem
						key={item.id}
						index={index}
						setCurrent={() => setCurrent(item.id)}
						item={item}
						collapsed={collapsed}
					/>
				))}
			</AnimatePresence>
		</nav>
	);
};
