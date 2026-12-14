import {LogIn, SquareKanbanIcon} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';
import {IconButton} from '@/ui/IconButton';
import {Spacer} from '@/ui/Spacer';
import {saveReturnUrl} from '@/utils/returnUrl';

import * as style from './AppBar.css';
import {AccountMenu} from './components/AccountMenu';
import {Settings} from './components/Settings';

export const AppBar = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const {logout, userData, isAuth} = useAuth();

	const handleLogout = async () => {
		await logout();
		navigate(ROUTES.HOME);
	};

	const handleLogin = () => {
		saveReturnUrl(location.pathname, location.search);
		navigate(ROUTES.LOGIN);
	};

	const visibleName = userData?.displayName?.trim() || userData?.username;

	return (
		<div className={style.appBar} aria-label="app-bar">
			<IconButton size="medium" aria-label="Главная" onClick={() => navigate(ROUTES.HOME)}>
				<SquareKanbanIcon />
			</IconButton>

			<span className={style.brand}>Retrospective</span>

			<Spacer />

			{isAuth && visibleName ? (
				<AccountMenu
					name={visibleName}
					isAdmin={!!userData?.roles.includes('ADMIN')}
					onProfile={() => navigate(ROUTES.PROFILE)}
					onAdmin={() => navigate(ROUTES.ADMIN)}
					onAnalytics={() => navigate(ROUTES.TEST)}
					onLogout={handleLogout}
				/>
			) : (
				<>
					<Settings />
					<button type="button" className={style.loginButton} onClick={handleLogin}>
						<LogIn size={16} />
						Войти
					</button>
				</>
			)}
		</div>
	);
};
