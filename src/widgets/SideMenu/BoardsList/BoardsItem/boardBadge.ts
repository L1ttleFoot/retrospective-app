const firstChars = (word: string, count: number) => Array.from(word).slice(0, count).join('');

export const getBoardInitials = (title: string): string => {
	const words = title.trim().split(/\s+/).filter(Boolean);

	if (!words.length) return '';

	const initials =
		words.length === 1
			? firstChars(words[0], 2)
			: words
					.slice(0, 2)
					.map((word) => firstChars(word, 1))
					.join('');

	return initials.toUpperCase();
};

export const getBoardHue = (id: string): number =>
	Array.from(id).reduce((hue, char) => (hue * 31 + (char.codePointAt(0) ?? 0)) % 360, 0);
