import {Placement, autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';
import {ChevronDown, CircleUserRound, LogOut, Moon, User} from 'lucide-react';
import {useEffect, useRef} from 'react';

import {useModal} from '@/src/shared/hooks/useModal';
import {useTheme} from '@/store/useTheme';
import {Backdrop} from '@/ui/Backdrop';
import {Portal} from '@/ui/Portal';
import {ToggleButton} from '@/ui/ToggleButton';

import * as style from './AccountMenu.css';

type AccountMenuProps = {
	name: string;
	isAdmin: boolean;
	isGuest?: boolean;
	compact?: boolean;
	onProfile: () => void;
	onAdmin: () => void;
	onLogout: () => void;
};

export const AccountMenu = ({
	name,
	isAdmin,
	isGuest = false,
	compact = false,
	onProfile,
	onAdmin,
	onLogout,
}: AccountMenuProps) => {
	const {open, toggleOpen, handleClose} = useModal();
	const firstItemRef = useRef<HTMLButtonElement>(null);
	const chipRef = useRef<HTMLButtonElement>(null);

	const {refs, strategy, x, y} = useFloating<HTMLButtonElement>({
		placement: 'bottom-end' as Placement,
		middleware: [offset(8), flip({padding: 10}), shift({padding: 10})],
		whileElementsMounted: autoUpdate,
	});

	const {currentTheme, toggleTheme} = useTheme();

	useEffect(() => {
		if (open) {
			firstItemRef.current?.focus();
		}
	}, [open]);

	const closeMenu = () => {
		handleClose();
		chipRef.current?.focus();
	};

	const run = (action: () => void) => () => {
		handleClose();
		action();
	};

	return (
		<>
			<button
				type="button"
				className={compact ? `${style.chip} ${style.chipCompact}` : style.chip}
				ref={(node) => {
					chipRef.current = node;
					refs.setReference(node);
				}}
				aria-controls="account-menu"
				aria-expanded={open}
				aria-label={`Меню пользователя: ${name}`}
				onClick={toggleOpen}
			>
				<span className={style.avatar}>{name.charAt(0).toUpperCase()}</span>
				{!compact && (
					<>
						<span className={style.userName}>{name}</span>
						<ChevronDown size={16} />
					</>
				)}
			</button>

			{open && (
				<Portal portalId="modal-root">
					<Backdrop onClose={closeMenu} isTransparent>
						<div
							id="account-menu"
							role="group"
							aria-label="Меню пользователя"
							className={style.menu}
							ref={refs.setFloating}
							style={{position: strategy, top: y ?? 0, left: x ?? 0}}
							onKeyDown={(e) => {
								if (e.key === 'Escape') closeMenu();
							}}
						>
							{!isGuest && (
								<button
									type="button"
									ref={firstItemRef}
									className={style.item}
									onClick={run(onProfile)}
								>
									<CircleUserRound size={16} />
									Профиль
								</button>
							)}

							{isAdmin && (
								<button type="button" className={style.item} onClick={run(onAdmin)}>
									<User size={16} />
									Админ-панель
								</button>
							)}

							<div className={style.separator} />

							<div className={style.themeRow}>
								<span className={style.themeLabel}>
									<Moon size={16} />
									Тёмная тема
								</span>
								<ToggleButton
									ref={isGuest ? firstItemRef : undefined}
									value={currentTheme === 'dark'}
									onToggle={toggleTheme}
									aria-label="Тёмная тема"
									aria-pressed={currentTheme === 'dark'}
								/>
							</div>

							<div className={style.separator} />

							<button type="button" className={style.item} onClick={run(onLogout)}>
								<LogOut size={16} />
								Выйти
							</button>
						</div>
					</Backdrop>
				</Portal>
			)}
		</>
	);
};
