import {autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Copy, CopyCheck, X} from 'lucide-react';
import {motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';

import {useCopy} from '@/hooks/useCopy';
import {Board} from '@/src/widgets/Board/Board.types';
import {useBoardId} from '@/src/widgets/Board/hooks/useBoardId';
import {toasts} from '@/store/useToasts';
import {AnimatedIcon} from '@/ui/AnimatedIcon';
import {IconButton} from '@/ui/IconButton';
import {Portal} from '@/ui/Portal';
import {formatDate} from '@/utils/dateUtils';

import {deleteBoard} from '../../api';
import * as styles from './BoardsItem.css';
import {getBoardInitials} from './boardBadge';

type BoardItem = {item: Board; index: number; setCurrent: () => void; collapsed?: boolean};

export const BoardsItem = (props: BoardItem) => {
	const {item, index, setCurrent, collapsed = false} = props;

	const queryClient = useQueryClient();

	const navigate = useNavigate();

	const currentBoardId = useBoardId();

	const {copy, copied} = useCopy();

	const [hovered, setHovered] = useState(false);

	const {refs, floatingStyles, update} = useFloating({
		open: hovered,
		placement: 'right',
		strategy: 'fixed',
		middleware: [offset(8), flip(), shift({padding: 8})],
	});

	useEffect(() => {
		const {reference, floating} = refs;

		if (!reference.current || !floating.current) return;

		return autoUpdate(reference.current, floating.current, update);
	}, [refs, update]);

	const {mutate} = useMutation({
		mutationFn: deleteBoard,
		onMutate: async (variables) => {
			const id = variables;

			const previousData = queryClient.getQueryData(['boards']) as Board[];

			queryClient.setQueryData(['boards'], (old: {boards: Board[]}) => ({
				boards: old.boards.filter((board) => board.id !== id),
			}));

			return {previousData, id};
		},
		onError: (_err, _id, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(['boards'], context.previousData);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: ['boards']});
		},
	});

	const handleDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
		e.stopPropagation();

		mutate(item.id);

		if (currentBoardId === item.id) {
			navigate({pathname: '/'});
		}
	};

	const handleSelect = () => {
		setHovered(false);
		setCurrent();
	};

	return (
		<motion.div
			ref={refs.setReference}
			initial={{x: '-20rem', opacity: 0}}
			animate={{x: 0, opacity: 1}}
			exit={{x: '-20rem', opacity: 0}}
			transition={{duration: 0.3, delay: index * 0.05}}
			onMouseEnter={() => {
				if (collapsed) setHovered(true);
			}}
			onMouseLeave={() => setHovered(false)}
			className={styles.item({collapsed, current: item.id === currentBoardId})}
		>
			<button
				type="button"
				className={styles.boardButton({collapsed})}
				onClick={handleSelect}
				onFocus={() => {
					if (collapsed) setHovered(true);
				}}
				onBlur={() => setHovered(false)}
				aria-label={item.title}
				aria-current={item.id === currentBoardId ? 'page' : undefined}
			>
				{collapsed ? (
					<span className={styles.initials}>{getBoardInitials(item.title)}</span>
				) : (
					<div className={styles.info}>
						<span>{item.title}</span>
						<span className={styles.createdDate}>{formatDate(item.createdAt)}</span>
					</div>
				)}
			</button>

			{!collapsed && (
				<>
					<IconButton
						size="verySmall"
						aria-label="Копировать ссылку"
						onClick={async (e) => {
							e.stopPropagation();
							const url = new URL(window.location.href);
							url.searchParams.set('id', item.id);
							if (await copy(url.toString())) {
								toasts.success('Ссылка скопирована');
							}
						}}
						withTheme={true}
					>
						<AnimatedIcon iconKey={copied ? 'copied' : 'copy'}>
							{copied ? <CopyCheck /> : <Copy />}
						</AnimatedIcon>
					</IconButton>
					<IconButton
						size="small"
						aria-label="Удалить доску"
						onClick={(e) => handleDelete(e)}
						withTheme={true}
					>
						<X />
					</IconButton>
				</>
			)}

			<Portal>
				{hovered && collapsed && (
					<div
						className={styles.tooltip}
						ref={refs.setFloating}
						style={floatingStyles}
						role="tooltip"
					>
						{item.title ? `${item.title} • ` : ''}
						{formatDate(item.createdAt)}
					</div>
				)}
			</Portal>
		</motion.div>
	);
};
