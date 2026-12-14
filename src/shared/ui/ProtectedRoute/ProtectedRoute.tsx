import {ReactElement} from 'react';
import {Navigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {useAuth} from '@/store/useAuth';

type ProtectedRouteProps = {element: ReactElement; allowedRoles?: string[]};

export const ProtectedRoute = ({element, allowedRoles}: ProtectedRouteProps) => {
	const {userData} = useAuth();

	if (!userData) {
		return <Navigate to="/login" replace />;
	}

	const hasAccess = allowedRoles
		? userData.roles.some((role) => allowedRoles.includes(role))
		: true;

	return hasAccess ? element : <Navigate to={ROUTES.FORBIDDEN} replace />;
};
