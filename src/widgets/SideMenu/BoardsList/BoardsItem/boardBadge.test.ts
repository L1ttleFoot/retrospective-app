import {describe, expect, it} from 'vitest';

import {getBoardInitials} from './boardBadge';

describe('getBoardInitials', () => {
	it('берёт первые буквы двух слов', () => {
		expect(getBoardInitials('Личный план')).toBe('ЛП');
	});

	it('для одного слова берёт первые два символа', () => {
		expect(getBoardInitials('Test')).toBe('TE');
		expect(getBoardInitials('312')).toBe('31');
	});

	it('для одного слова из одного символа берёт один символ', () => {
		expect(getBoardInitials('A')).toBe('A');
	});

	it('для длинного слова без пробелов берёт ровно два символа', () => {
		expect(getBoardInitials('Оченьдлинноеназвание')).toHaveLength(2);
	});

	it('для пустого и пробельного названия возвращает пустую строку', () => {
		expect(getBoardInitials('')).toBe('');
		expect(getBoardInitials('   ')).toBe('');
	});

	it('не разрезает эмодзи пополам', () => {
		expect(getBoardInitials('🚀')).toBe('🚀');
	});
});
