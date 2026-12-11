import {useEffect, useRef} from 'react';

export interface TelegramUser {
	id: number;
	first_name: string;
	last_name?: string;
	username?: string;
	photo_url?: string;
	auth_date: number;
	hash: string;
}

interface TelegramLoginButtonProps {
	botName: string;
	buttonSize?: 'large' | 'medium' | 'small';
	cornerRadius?: number;
}

export const TelegramLoginButton = ({
	botName,
	buttonSize = 'large',
	cornerRadius = 8,
}: TelegramLoginButtonProps) => {
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const script = document.createElement('script');
		script.src = 'https://telegram.org/js/telegram-widget.js?22';
		script.setAttribute('data-telegram-login', botName);
		script.setAttribute('data-size', buttonSize);
		script.setAttribute('data-radius', cornerRadius.toString());
		script.setAttribute('data-auth-url', window.location.origin + window.location.pathname);
		script.async = true;

		const container = containerRef.current;
		if (container) {
			container.innerHTML = '';
			container.appendChild(script);
		}

		return () => {
			if (container) {
				container.innerHTML = '';
			}
		};
	}, [botName, buttonSize, cornerRadius]);

	return <div ref={containerRef} />;
};
