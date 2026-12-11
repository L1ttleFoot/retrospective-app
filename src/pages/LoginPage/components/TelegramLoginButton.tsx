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
	onAuth: (user: TelegramUser) => void;
	buttonSize?: 'large' | 'medium' | 'small';
	cornerRadius?: number;
}

declare global {
	interface Window {
		onTelegramAuth?: (user: TelegramUser) => void;
	}
}

export const TelegramLoginButton = ({
	botName,
	onAuth,
	buttonSize = 'large',
	cornerRadius = 8,
}: TelegramLoginButtonProps) => {
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		window.onTelegramAuth = (user: TelegramUser) => {
			onAuth(user);
		};

		const script = document.createElement('script');
		script.src = 'https://telegram.org/js/telegram-widget.js?22';
		script.setAttribute('data-telegram-login', botName);
		script.setAttribute('data-size', buttonSize);
		script.setAttribute('data-radius', cornerRadius.toString());
		script.setAttribute('data-onauth', 'onTelegramAuth(user)');
		script.async = true;

		const container = containerRef.current;
		if (container) {
			container.innerHTML = '';
			container.appendChild(script);
		}

		return () => {
			delete window.onTelegramAuth;
			if (container) {
				container.innerHTML = '';
			}
		};
	}, [botName, buttonSize, cornerRadius, onAuth]);

	return <div ref={containerRef} />;
};
