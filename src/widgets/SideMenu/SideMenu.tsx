import {ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useState} from 'react';

import {useAuth} from '@/store/useAuth';
import {useSideMenu} from '@/store/useSideMenu';
import {IconButton} from '@/ui/IconButton';

import {BoardsList} from './BoardsList';
import {CreateBoard} from './CreateBoard';
import * as style from './SideMenu.css';

export const SideMenu = () => {
	const {isAuth} = useAuth();

	const collapsed = useSideMenu((state) => state.collapsed);
	const setCollapsed = useSideMenu((state) => state.setCollapsed);

	const [focusCreate, setFocusCreate] = useState(false);

	const handleToggle = () => {
		setFocusCreate(false);
		setCollapsed(!collapsed);
	};

	const handleCreate = () => {
		setFocusCreate(true);
		setCollapsed(false);
	};

	if (!isAuth) return null;

	return (
		<motion.div
			animate={{width: collapsed ? 64 : 280}}
			transition={{type: 'spring', stiffness: 300, damping: 30}}
			className={style.selector({collapsed})}
		>
			{collapsed && (
				<div className={style.header({collapsed})}>
					<IconButton size="big" withTheme aria-label="Новая доска" onClick={handleCreate}>
						<Plus />
					</IconButton>
				</div>
			)}
			<div className={style.scrollArea({collapsed})}>
				<AnimatePresence initial={false}>
					{!collapsed && (
						<motion.div
							key="create"
							initial={{opacity: 0}}
							animate={{opacity: 1}}
							exit={{opacity: 0, height: 0}}
							style={{width: '100%', overflow: 'hidden'}}
						>
							<CreateBoard autoFocus={focusCreate} />
						</motion.div>
					)}
				</AnimatePresence>
				<BoardsList collapsed={collapsed} />
			</div>
			<div className={style.footer({collapsed})}>
				<IconButton
					size="big"
					withTheme
					aria-label={collapsed ? 'Развернуть панель' : 'Свернуть панель'}
					onClick={handleToggle}
				>
					{collapsed ? <ChevronRight /> : <ChevronLeft />}
				</IconButton>
			</div>
		</motion.div>
	);
};
