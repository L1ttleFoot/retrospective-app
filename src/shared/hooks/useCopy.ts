import {useState} from 'react';

export const useCopy = () => {
	const [copied, setCopied] = useState(false);

	const copy = async (text: string) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
			return true;
		} catch (err) {
			console.error('Ошибка копирования:', err);
			return false;
		}
	};

	return {copy, copied};
};
