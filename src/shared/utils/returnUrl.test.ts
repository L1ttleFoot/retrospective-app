import {afterEach, describe, expect, it} from 'vitest';

import {clearReturnUrl, readReturnUrl, saveReturnUrl} from './returnUrl';

describe('returnUrl', () => {
	afterEach(() => {
		sessionStorage.clear();
	});

	it('сохраняет адрес вместе с query-строкой', () => {
		saveReturnUrl('/', '?id=b1');

		expect(sessionStorage.getItem('returnUrl')).toBe('/?id=b1');
		expect(readReturnUrl()).toBe('/?id=b1');
	});

	it('без сохранённого адреса уводит на главную', () => {
		expect(readReturnUrl()).toBe('/');
	});

	it('пустая запись уводит на главную', () => {
		sessionStorage.setItem('returnUrl', '');

		expect(readReturnUrl()).toBe('/');
	});

	it('не уводит обратно на логин', () => {
		sessionStorage.setItem('returnUrl', '/login');

		expect(readReturnUrl()).toBe('/');
	});

	it.each(['/LOGIN', '/Login', '/login/', '/login?x=1', '/login/?x=1', '/login#top'])(
		'не уводит обратно на логин: %s',
		(value) => {
			sessionStorage.setItem('returnUrl', value);

			expect(readReturnUrl()).toBe('/');
		},
	);

	it.each([
		'//evil.com',
		'/\\evil.com',
		'/\t/evil.com',
		'/\t//evil.com',
		' //evil.com',
		'\t//evil.com',
		'https://evil.com',
		'javascript:alert(1)',
	])('не уводит на чужой адрес: %s', (value) => {
		sessionStorage.setItem('returnUrl', value);

		expect(readReturnUrl()).toBe('/');
	});

	it('возвращает адрес с query-строкой', () => {
		sessionStorage.setItem('returnUrl', '/?id=b1');

		expect(readReturnUrl()).toBe('/?id=b1');
	});

	it('удаляет сохранённый адрес', () => {
		saveReturnUrl('/', '?id=b1');
		clearReturnUrl();

		expect(sessionStorage.getItem('returnUrl')).toBeNull();
		expect(readReturnUrl()).toBe('/');
	});
});
