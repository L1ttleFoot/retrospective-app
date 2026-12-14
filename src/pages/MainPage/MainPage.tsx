import {Board} from '@/src/widgets/Board';
import {SideMenu} from '@/src/widgets/SideMenu';

import * as style from './MainPage.css';

export const MainPage = () => {
	return (
		<div className={style.main}>
			<SideMenu />
			<div className={style.boardArea}>
				<Board />
			</div>
		</div>
	);
};
