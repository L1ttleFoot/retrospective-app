import {ChartColumn, LogIn, LogOut, User} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';
import {IconButton} from '@/ui/IconButton';
import {Spacer} from '@/ui/Spacer';

import * as style from './AppBar.css';
import {Settings} from './components/Settings';

export const AppBar = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const {logout, userData, isAuth} = useAuth();

	const handleLogout = async () => {
		await logout();
		navigate('/');
	};

	const handleLogin = () => {
		const currentUrl = `${location.pathname}${location.search}`;
		sessionStorage.setItem('returnUrl', currentUrl);
		navigate(ROUTES.LOGIN);
	};

	const handleNavigate = () => {
		navigate(ROUTES.ADMIN);
	};

	const handleNavigateTest = () => {
		navigate(ROUTES.TEST);
	};

	const username = userData?.username;

	return (
		<div className={style.appBar} aria-label="app-bar">
			{isAuth && userData?.roles.includes('ADMIN') && (
				<>
					<IconButton size="small" onClick={handleNavigate} color={'#52b788'}>
						<User />
					</IconButton>

					<IconButton size="small" onClick={handleNavigateTest} color={'#52b788'}>
						<ChartColumn />
					</IconButton>
				</>
			)}

			<Spacer />

			{isAuth && <div>{username}</div>}

			<Settings />

			{isAuth ? (
				<IconButton
					size={'small'}
					onClick={handleLogout}
					color={'#52b788'}
					aria-label="logout-button"
				>
					<LogOut />
				</IconButton>
			) : (
				<IconButton
					size={'small'}
					onClick={handleLogin}
					color={'#52b788'}
					aria-label="login-button"
				>
					<LogIn />
				</IconButton>
			)}
		</div>
	);
};
