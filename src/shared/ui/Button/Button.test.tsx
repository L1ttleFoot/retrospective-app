import {screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';

import {render} from '@/utils/testUtils';

import {Button} from './Button';
import {buttonRecipe} from './Button.css';

describe('button component', () => {
	it('should render text inside button', () => {
		render(<Button>Test button</Button>);

		const buttonElemnt = screen.getByRole('button', {name: /Test button/i});

		expect(buttonElemnt).toBeInTheDocument();
	});

	it('should handle onclick event', async () => {
		const user = userEvent.setup();
		const handleClick = vi.fn();

		render(<Button onClick={handleClick}>Click</Button>);

		const buttonElement = screen.getByRole('button', {name: /click/i});

		await user.click(buttonElement);
		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	it('сохраняет переданный className вместе с классами recipe и остаётся кликабельной', async () => {
		const user = userEvent.setup();
		const handleClick = vi.fn();

		render(
			<Button className="custom-class" onClick={handleClick}>
				Опасная кнопка
			</Button>,
		);

		const buttonElement = screen.getByRole('button', {name: 'Опасная кнопка'});

		expect(buttonElement).toHaveClass('custom-class');
		expect(buttonElement).toHaveClass(buttonRecipe());

		await user.click(buttonElement);
		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	it('вариант compact делает кнопку компактной и не растягивает её', () => {
		render(<Button compact>Компактная</Button>);

		const buttonElement = screen.getByRole('button', {name: 'Компактная'});

		expect(buttonElement).toHaveClass(buttonRecipe({compact: true}));
		expect(getComputedStyle(buttonElement).height).toBe('32px');
		expect(getComputedStyle(buttonElement).width).toBe('auto');
	});
});
