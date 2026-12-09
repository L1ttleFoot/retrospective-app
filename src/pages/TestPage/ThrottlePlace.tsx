import {useThrottle} from '@/hooks/useThrottle';

import * as style from './TestPage.css';

export const ThrottlePlace = () => {
	const throttledFunc = useThrottle(
		(e: {clientX: number; clientY: number}) => console.log({x: e.clientX, y: e.clientY}),
		1000,
	);

	const onMouseMoveHandler: React.MouseEventHandler<HTMLDivElement> = (e) => {
		throttledFunc(e);
	};

	return (
		<div className={style.testSandboxes} onMouseMove={onMouseMoveHandler}>
			Throttle Test Place
		</div>
	);
};
