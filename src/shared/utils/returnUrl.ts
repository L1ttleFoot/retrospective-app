import {ROUTES} from '@/consts/routes';

const RETURN_URL_KEY = 'returnUrl';

export const saveReturnUrl = (pathname: string, search: string) => {
	sessionStorage.setItem(RETURN_URL_KEY, `${pathname}${search}`);
};

export const clearReturnUrl = () => {
	sessionStorage.removeItem(RETURN_URL_KEY);
};

export const readReturnUrl = () => {
	const returnUrl = sessionStorage.getItem(RETURN_URL_KEY);

	if (!returnUrl?.startsWith('/') || /^\/[/\\]/.test(returnUrl)) return ROUTES.HOME;

	const url = new URL(returnUrl, window.location.origin);

	if (url.origin !== window.location.origin) return ROUTES.HOME;

	if (url.pathname.replace(/\/+$/, '').toLowerCase() === ROUTES.LOGIN) return ROUTES.HOME;

	return url.pathname + url.search + url.hash;
};
