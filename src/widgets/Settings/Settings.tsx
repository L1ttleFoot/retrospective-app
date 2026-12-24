import {Placement, autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';
import {SettingsIcon} from 'lucide-react';
import {useEffect, useRef} from 'react';

import {useModal} from '@/src/shared/hooks/useModal';
import {useTheme} from '@/store/useTheme';
import {Backdrop} from '@/ui/Backdrop';
import {IconButton} from '@/ui/IconButton';
import {Portal} from '@/ui/Portal';
import {ToggleButton} from '@/ui/ToggleButton';

import * as style from './Settings.css';

export const Settings = () => {
	const {open, toggleOpen, handleClose} = useModal();
	const toggleRef = useRef<HTMLButtonElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);

	const {refs, strategy, x, y} = useFloating<HTMLButtonElement>({
		placement: 'bottom-end' as Placement,
		middleware: [offset(10), flip({padding: 10}), shift({padding: 10})],

		whileElementsMounted: autoUpdate,
	});

	const {currentTheme, toggleTheme} = useTheme();

	useEffect(() => {
		if (open) {
			toggleRef.current?.focus();
		}
	}, [open]);

	const closeSettings = () => {
		handleClose();
		buttonRef.current?.focus();
	};

	return (
		<>
			<IconButton
				onClick={toggleOpen}
				size="small"
				ref={(node) => {
					buttonRef.current = node;
					refs.setReference(node);
				}}
				aria-label="Настройки темы"
				aria-expanded={open}
				aria-controls="theme-settings"
			>
				<SettingsIcon />
			</IconButton>

			{open && (
				<Portal portalId="modal-root">
					<Backdrop onClose={closeSettings} isTransparent>
						<div
							id="theme-settings"
							role="group"
							aria-label="Настройки темы"
							className={style.modal}
							ref={refs.setFloating}
							style={{position: strategy, top: y ?? 0, left: x ?? 0}}
							onKeyDown={(e) => {
								if (e.key === 'Escape') closeSettings();
							}}
						>
							<div className={style.row}>
								<span className={style.label}>Тёмная тема</span>
								<ToggleButton
									ref={toggleRef}
									value={currentTheme === 'dark'}
									onToggle={toggleTheme}
									aria-label="Тёмная тема"
									aria-pressed={currentTheme === 'dark'}
								></ToggleButton>
							</div>
						</div>
					</Backdrop>
				</Portal>
			)}
		</>
	);
};
