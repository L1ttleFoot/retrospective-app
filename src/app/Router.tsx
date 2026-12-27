import {Navigate, Route, Routes} from 'react-router-dom';

import {ROLES} from '@/consts/roles';
import {ROUTES} from '@/consts/routes';
import {AdminPage} from '@/src/pages/AdminPage';
import {ForbidenPage} from '@/src/pages/ForbidenPage';
import {NotFoundPage} from '@/src/pages/NotFoundPage';
import {RegisterPage} from '@/src/pages/RegisterPage';
import {ReactionsRoute, RolesRoute, UsersRoute} from '@/src/widgets/AdminDashboard';
import {ProtectedRoute} from '@/ui/ProtectedRoute';

import {LoginPage} from '../pages/LoginPage';
import {MainPage} from '../pages/MainPage';
import {ProfilePage} from '../pages/ProfilePage';
import {MainLayout} from './Layouts/MainLayout';

export function Router() {
	return (
		<Routes>
			<Route element={<MainLayout />}>
				<Route path={ROUTES.HOME} element={<MainPage />} />
				<Route path={ROUTES.PROFILE} element={<ProtectedRoute element={<ProfilePage />} />} />
				<Route
					path={ROUTES.ADMIN}
					element={<ProtectedRoute element={<AdminPage />} allowedRoles={[ROLES.ADMIN]} />}
				>
					<Route index element={<Navigate to={ROUTES.ADMIN_USERS} replace />} />
					<Route path={ROUTES.ADMIN_USERS} element={<UsersRoute />} />
					<Route path={ROUTES.ADMIN_ROLES} element={<RolesRoute />} />
					<Route path={ROUTES.ADMIN_REACTIONS} element={<ReactionsRoute />} />
					<Route path="*" element={<Navigate to={ROUTES.ADMIN_USERS} replace />} />
				</Route>
			</Route>
			<Route path={ROUTES.REGISTER} element={<RegisterPage />} />
			<Route path={ROUTES.LOGIN} element={<LoginPage />} />
			<Route path={ROUTES.FORBIDDEN} element={<ForbidenPage />} />
			<Route path="*" element={<NotFoundPage />} />
		</Routes>
	);
}
