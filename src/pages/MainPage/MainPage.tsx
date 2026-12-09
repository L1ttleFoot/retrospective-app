import {motion} from 'motion/react';

import {AppBar} from '@/src/widgets/AppBar';
import {Board} from '@/src/widgets/Board';
import {SideMenu} from '@/src/widgets/SideMenu';

import * as style from './MainPage.css';

export const MainPage = () => {
	return (
		<div className={style.wrapper}>
			<AppBar />
			<div className={style.main}>
				<SideMenu />
				<motion.div layout className={style.boardArea}>
					<Board />
				</motion.div>
			</div>
		</div>
	);
};
