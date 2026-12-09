import {ChevronLeft, ChevronRight, Plus} from 'lucide-react';
import {useState} from 'react';

import {useAuth} from '@/store/useAuth';
import {IconButton} from '@/ui/IconButton';

import {BoardsList} from './BoardsList';
import {CreateBoard} from './CreateBoard';
import * as style from './SideMenu.css';

export const SideMenu = () => {
	const {isAuth} = useAuth();

	const [collapsed, setCollapsed] = useState(false);
	const [focusCreate, setFocusCreate] = useState(false);

	const handleToggle = () => {
		setFocusCreate(false);
		setCollapsed((value) => !value);
	};

	const handleCreate = () => {
		setFocusCreate(true);
		setCollapsed(false);
	};

	if (!isAuth) return null;

	return (
		<div className={style.selector({collapsed})}>
			{collapsed && (
				<div className={style.header({collapsed})}>
					<IconButton size="big" withTheme aria-label="Новая доска" onClick={handleCreate}>
						<Plus />
					</IconButton>
				</div>
			)}
			<div className={style.scrollArea({collapsed})}>
				{!collapsed && <CreateBoard autoFocus={focusCreate} />}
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
		</div>
	);
};
