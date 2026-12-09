import {useDebounce} from '@/hooks/useDebounce';

import * as style from './TestPage.css';

export const DebouncePlace = () => {
	const debouncedFunc = useDebounce(
		(e: {clientX: number; clientY: number}) => console.log({x: e.clientX, y: e.clientY}),
		200,
	);

	const onMouseMoveHandler: React.MouseEventHandler<HTMLDivElement> = (e) => {
		debouncedFunc(e);
	};

	return (
		<div className={style.testSandboxes} onMouseMove={onMouseMoveHandler}>
			Debounce Test Place
		</div>
	);
};
