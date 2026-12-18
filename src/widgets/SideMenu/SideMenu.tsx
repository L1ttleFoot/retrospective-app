import {ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';
import {useSideMenu} from '@/store/useSideMenu';
import {IconButton} from '@/ui/IconButton';

import {AccountMenu} from './AccountMenu';
import {BoardsList} from './BoardsList';
import {CreateBoard} from './CreateBoard';
import * as style from './SideMenu.css';

export const SideMenu = () => {
	const {isAuth, userData, logout} = useAuth();
	const navigate = useNavigate();

	const collapsed = useSideMenu((state) => state.collapsed);
	const setCollapsed = useSideMenu((state) => state.setCollapsed);

	const [focusCreate, setFocusCreate] = useState(false);

	const visibleName = userData?.displayName?.trim() || userData?.username;

	const handleLogout = async () => {
		await logout();
		navigate(ROUTES.HOME);
	};

	const handleToggle = () => {
		setFocusCreate(false);
		setCollapsed(!collapsed);
	};

	const handleCreate = () => {
		setFocusCreate(true);
		setCollapsed(false);
	};

	if (!isAuth || userData?.isGuest) return null;

	return (
		<motion.div
			animate={{width: collapsed ? 64 : 280}}
			transition={{type: 'spring', stiffness: 300, damping: 25}}
			//transition={{type: 'spring', stiffness: 450, damping: 35, mass: 0.8}}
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
							initial={{opacity: 0, height: 0}}
							animate={{opacity: 1, height: 'auto'}}
							exit={{opacity: 0, height: 0}}
							style={{width: '100%', overflow: 'hidden'}}
							transition={{duration: 0.2, ease: 'easeOut'}}
						>
							<CreateBoard autoFocus={focusCreate} />
						</motion.div>
					)}
				</AnimatePresence>
				<BoardsList collapsed={collapsed} />
			</div>
			<div className={style.footer({collapsed})}>
				{visibleName && (
					<div className={style.account({collapsed})}>
						<AccountMenu
							name={visibleName}
							isAdmin={!!userData?.roles.includes('ADMIN')}
							isGuest={userData?.isGuest}
							compact={collapsed}
							onProfile={() => navigate(ROUTES.PROFILE)}
							onAdmin={() => navigate(ROUTES.ADMIN)}
							onLogout={handleLogout}
						/>
					</div>
				)}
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
