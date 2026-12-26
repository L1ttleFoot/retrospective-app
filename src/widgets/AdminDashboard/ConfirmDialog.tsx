import {ReactNode, useEffect, useId} from 'react';

import {Backdrop} from '@/ui/Backdrop';
import {Button} from '@/ui/Button';
import {Portal} from '@/ui/Portal';

import * as style from './Overlays.css';

type ConfirmDialogProps = {
	title: string;
	message: ReactNode;
	confirmLabel?: string;
	isPending?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
};

export const ConfirmDialog = ({
	title,
	message,
	confirmLabel = 'Удалить',
	isPending = false,
	onConfirm,
	onCancel,
}: ConfirmDialogProps) => {
	const titleId = useId();

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && !isPending) {
				onCancel();
			}
		};
		document.addEventListener('keydown', handleKeyDown);

		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [isPending, onCancel]);

	return (
		<Portal portalId="modal-root">
			<div className={style.overlay}>
				<Backdrop
					onClose={() => {
						if (!isPending) {
							onCancel();
						}
					}}
				>
					<div className={style.confirm} role="dialog" aria-modal="true" aria-labelledby={titleId}>
						<h2 id={titleId} className={style.title}>
							{title}
						</h2>
						<p className={style.confirmMessage}>{message}</p>
						<div className={style.actions}>
							<Button variant="outline" autoFocus disabled={isPending} onClick={onCancel}>
								Отмена
							</Button>
							<Button className={style.dangerButton} disabled={isPending} onClick={onConfirm}>
								{confirmLabel}
							</Button>
						</div>
					</div>
				</Backdrop>
			</div>
		</Portal>
	);
};
