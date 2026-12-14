import {Suspense, lazy} from 'react';
import {Route, Routes} from 'react-router-dom';

import {ROLES} from '@/consts/roles';
import {ROUTES} from '@/consts/routes';
import {AdminPage} from '@/src/pages/AdminPage';
import {ForbidenPage} from '@/src/pages/ForbidenPage';
import {NotFoundPage} from '@/src/pages/NotFoundPage';
import {RegisterPage} from '@/src/pages/RegisterPage';
import {LoadingSpiner} from '@/ui/LoadingSpiner';
import {ProtectedRoute} from '@/ui/ProtectedRoute';

import {LoginPage} from '../pages/LoginPage';
import {MainPage} from '../pages/MainPage';
import {ProfilePage} from '../pages/ProfilePage';
import {MainLayout} from './Layouts/MainLayout';

const Test = lazy(() => import('../pages/TestPage').then(({Test}) => ({default: Test})));
const SomeTestPage = lazy(() =>
	import('../pages/SomeTestPage').then(({SomeTestPage}) => ({default: SomeTestPage})),
);
const ThreeJS = lazy(() => import('../pages/ThreeJs').then(({ThreeJS}) => ({default: ThreeJS})));

export function Router() {
	return (
		<Suspense fallback={<LoadingSpiner />}>
			<Routes>
				<Route element={<MainLayout />}>
					<Route path={ROUTES.HOME} element={<MainPage />} />
					<Route path={ROUTES.PROFILE} element={<ProtectedRoute element={<ProfilePage />} />} />
					<Route
						path={ROUTES.ADMIN}
						element={<ProtectedRoute element={<AdminPage />} allowedRoles={[ROLES.ADMIN]} />}
					/>
					<Route path={ROUTES.TEST} element={<Test />} />
					<Route path={'/test1'} element={<SomeTestPage />} />
					<Route path={'/three'} element={<ThreeJS />} />
				</Route>
				<Route path={ROUTES.REGISTER} element={<RegisterPage />} />
				<Route path={ROUTES.LOGIN} element={<LoginPage />} />
				<Route path={ROUTES.FORBIDDEN} element={<ForbidenPage />} />
				<Route path="*" element={<NotFoundPage />} />
			</Routes>
		</Suspense>
	);
}
