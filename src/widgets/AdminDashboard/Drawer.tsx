import {X} from 'lucide-react';
import {ReactNode, useEffect, useId, useRef} from 'react';

import {Backdrop} from '@/ui/Backdrop';
import {Portal} from '@/ui/Portal';

import * as style from './Overlays.css';

type DrawerProps = {title: string; onClose: () => void; children: ReactNode};

export const Drawer = ({title, onClose, children}: DrawerProps) => {
	const titleId = useId();
	const panelRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const previousFocus =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const panel = panelRef.current;
		if (panel) {
			const target =
				panel.querySelector<HTMLElement>('input, textarea, select') ??
				panel.querySelector<HTMLElement>('button');
			target?.focus();
		}

		return () => {
			if (previousFocus?.isConnected) {
				previousFocus.focus();
			}
		};
	}, []);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		document.addEventListener('keydown', handleKeyDown);

		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [onClose]);

	return (
		<Portal portalId="modal-root">
			<div className={style.overlay}>
				<Backdrop onClose={onClose}>
					<aside
						ref={panelRef}
						className={style.drawer}
						role="dialog"
						aria-modal="true"
						aria-labelledby={titleId}
					>
						<header className={style.drawerHeader}>
							<h2 id={titleId} className={style.title}>
								{title}
							</h2>
							<button
								type="button"
								className={style.closeButton}
								aria-label="Закрыть"
								onClick={onClose}
							>
								<X size={18} aria-hidden="true" />
							</button>
						</header>
						<div className={style.drawerBody}>{children}</div>
					</aside>
				</Backdrop>
			</div>
		</Portal>
	);
};
