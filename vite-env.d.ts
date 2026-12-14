/// <reference types="vite/client" />

declare interface Window {
	__ENV__?: Record<string, string>;
}

interface TelegramWebApp {
	initData: string;
	initDataUnsafe: {
		user?: {
			id: number;
			first_name: string;
			last_name?: string;
			username?: string;
			photo_url?: string;
			language_code?: string;
			is_premium?: boolean;
		};
		[key: string]: any;
	};
	ready: () => void;
	sendData: (data: string) => void;
	[key: string]: any;
}

interface Window {
	Telegram?: {
		WebApp?: TelegramWebApp;
		Login?: {
			auth: (
				options: TelegramLoginOptions,
				callback: (data: TelegramLoginAuthResult | false) => void,
			) => void;
		};
	};
}

interface TelegramLoginAuthResult {
	id_token?: string;
	user?: Record<string, unknown>;
	error?: string;
}

interface TelegramLoginOptions {
	client_id: string;
	scope?: string[];
	nonce?: string;
}
