import {autoUpdate, flip, offset, shift, useFloating} from '@floating-ui/react-dom';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ClipboardCheck, Copy, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';

import {useCopy} from '@/hooks/useCopy';
import {Board} from '@/src/widgets/Board/Board.types';
import {useBoardId} from '@/src/widgets/Board/hooks/useBoardId';
import {IconButton} from '@/ui/IconButton';
import {Portal} from '@/ui/Portal';
import {Spacer} from '@/ui/Spacer';
import {formatDate} from '@/utils/dateUtils';

import {deleteBoard} from '../../api';
import * as Styled from './BoardsItem.styled';
import {getBoardHue, getBoardInitials} from './boardBadge';

type BoardItem = {item: Board; setCurrent: () => void; collapsed?: boolean};

export const BoardsItem = (props: BoardItem) => {
	const {item, setCurrent, collapsed = false} = props;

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

	const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key !== 'Enter' && e.key !== ' ') return;

		e.preventDefault();
		handleSelect();
	};

	return (
		<Styled.BoardsItem
			layout
			ref={refs.setReference}
			onClick={handleSelect}
			onMouseEnter={() => {
				if (collapsed) setHovered(true);
			}}
			onMouseLeave={() => setHovered(false)}
			onKeyDown={collapsed ? handleKeyDown : undefined}
			role={collapsed ? 'button' : undefined}
			tabIndex={collapsed ? 0 : undefined}
			aria-label={collapsed ? item.title : undefined}
			$isCurrent={item.id === currentBoardId}
			$collapsed={collapsed}
			$hue={getBoardHue(item.id)}
		>
			<AnimatePresence initial={false} mode="popLayout">
				{collapsed ? (
					<motion.span
						key="initials"
						layout
						initial={{opacity: 0}}
						animate={{opacity: 1}}
						exit={{opacity: 0}}
					>
						<Styled.Initials>{getBoardInitials(item.title)}</Styled.Initials>
					</motion.span>
				) : (
					<motion.div
						key="details"
						layout
						initial={{opacity: 0}}
						animate={{opacity: 1}}
						exit={{opacity: 0}}
						style={{display: 'flex', alignItems: 'center', gap: 5, width: '100%'}}
					>
						<Styled.Info>
							<Styled.Label>{item.title}</Styled.Label>
							<Styled.CreatedDate>{formatDate(item.createdAt)}</Styled.CreatedDate>
						</Styled.Info>
						<Spacer />
						<IconButton
							size="verySmall"
							aria-label="Копировать ссылку"
							onClick={() => copy(window.location.href)}
							withTheme={true}
						>
							{copied ? <ClipboardCheck /> : <Copy />}
						</IconButton>
						<IconButton
							size="small"
							aria-label="Удалить доску"
							onClick={(e) => handleDelete(e)}
							withTheme={true}
						>
							<X />
						</IconButton>
					</motion.div>
				)}
			</AnimatePresence>
			<Portal>
				{hovered && collapsed && (
					<Styled.Tooltip ref={refs.setFloating} style={floatingStyles} role="tooltip">
						{item.title ? `${item.title} • ` : ''}
						{formatDate(item.createdAt)}
					</Styled.Tooltip>
				)}
			</Portal>
		</Styled.BoardsItem>
	);
};
