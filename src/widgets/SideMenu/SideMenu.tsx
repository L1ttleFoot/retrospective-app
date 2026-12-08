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

	return (
		<div className={style.selector({collapsed})}>
			{isAuth && (
				<>
					<div className={style.header({collapsed})}>
						{collapsed && (
							<IconButton size="big" withTheme aria-label="Новая доска" onClick={handleCreate}>
								<Plus />
							</IconButton>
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
					{!collapsed && <CreateBoard autoFocus={focusCreate} />}
					<BoardsList collapsed={collapsed} />
				</>
			)}
		</div>
	);
};
