import {ChartColumn, LogIn, LogOut, Menu, User} from 'lucide-react';
import {useLocation, useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useModal} from '@/src/shared/hooks/useModal';
import {useAuth} from '@/store/useAuth';
import {Backdrop} from '@/ui/Backdrop';
import {IconButton} from '@/ui/IconButton';
import {Portal} from '@/ui/Portal';
import {Spacer} from '@/ui/Spacer';

import {SideMenu} from '../SideMenu';
import * as Styled from './AppBar.styled';
import {Settings} from './components/Settings';

export const AppBar = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const {logout, userData, isAuth} = useAuth();

	const {open, handleClose, toggleOpen} = useModal();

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
		<>
			<Styled.AppBar aria-label="app-bar">
				{isAuth && (
					<>
						<IconButton
							size="small"
							onClick={toggleOpen}
							color={'#52b788'}
							aria-label="boards-menu"
						>
							<Menu />
						</IconButton>

						{userData?.roles.includes('ADMIN') && (
							<>
								<IconButton size="small" onClick={handleNavigate} color={'#52b788'}>
									<User />
								</IconButton>

								<IconButton size="small" onClick={handleNavigateTest} color={'#52b788'}>
									<ChartColumn />
								</IconButton>
							</>
						)}
					</>
				)}

				<Spacer />

				{isAuth && <div>{username}</div>}

				{/* {themes.map((theme) => (
						<Radio
							key={theme.value}
							value={theme.value}
							name={'theme'}
							checked={currentTheme === theme.value}
							onChange={handleChange}
							label={theme.label}
						/>
					))} */}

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
			</Styled.AppBar>

			<Portal>
				{open && <Backdrop onClose={handleClose} isTransparent />}
				<SideMenu open={open} />
			</Portal>
		</>
	);
};
