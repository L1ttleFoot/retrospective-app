import {AnimatePresence, motion} from 'motion/react';
import {ReactNode} from 'react';

export const AnimatedIcon = ({iconKey, children}: {iconKey: string; children: ReactNode}) => (
	<AnimatePresence mode="wait" initial={false}>
		<motion.span
			key={iconKey}
			initial={{opacity: 0, scale: 0.6}}
			animate={{opacity: 1, scale: 1}}
			exit={{opacity: 0, scale: 0.6}}
			transition={{duration: 0.12}}
			style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}
		>
			{children}
		</motion.span>
	</AnimatePresence>
);
