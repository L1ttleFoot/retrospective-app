import {AnimatePresence, motion} from 'motion/react';

import {useToast} from '@/store/useToasts';

import {Portal} from '../Portal';
import * as style from './Toast.css';
import {ToastItem} from './ToastItem';

export const ToastsContainer = () => {
	const toasts = useToast((state) => state.toasts);

	return (
		<Portal portalId="toast-root">
			<div className={style.toastsContainer} role="status" aria-live="polite">
				<AnimatePresence initial={false}>
					{toasts.map((toast) => (
						<motion.div
							key={toast.id}
							initial={{x: '-20rem', opacity: 0}}
							animate={{x: 0, opacity: 1}}
							exit={{x: '20rem', opacity: 0}}
							transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
						>
							<ToastItem toast={toast} />
						</motion.div>
					))}
				</AnimatePresence>
			</div>
		</Portal>
	);
};
