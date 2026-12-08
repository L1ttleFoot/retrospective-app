import {flip, offset, useFloating} from '@floating-ui/react-dom';
import {SpringValue} from '@react-spring/web';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ClipboardCheck, Copy, X} from 'lucide-react';
import {useState} from 'react';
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

type BoardItem = {
	item: Board;
	setCurrent: () => void;
	style: Record<string, SpringValue>;
	collapsed?: boolean;
};

export const BoardsItem = (props: BoardItem) => {
	const {item, setCurrent, style, collapsed = false} = props;

	const queryClient = useQueryClient();

	const navigate = useNavigate();

	const currentBoardId = useBoardId();

	const {copy, copied} = useCopy();

	const [hovered, setHovered] = useState(false);

	const {refs, floatingStyles} = useFloating({
		open: hovered,
		placement: 'right',
		strategy: 'fixed',
		middleware: [offset(8), flip()],
	});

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

	return (
		<Styled.BoardsItem
			ref={refs.setReference}
			style={style}
			onClick={setCurrent}
			onMouseEnter={() => collapsed && setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			$isCurrent={item.id === currentBoardId}
			$collapsed={collapsed}
			$hue={getBoardHue(item.id)}
		>
			{collapsed ? (
				<Styled.Initials>{getBoardInitials(item.title)}</Styled.Initials>
			) : (
				<>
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
				</>
			)}
			<Portal>
				{hovered && collapsed && (
					<Styled.Tooltip ref={refs.setFloating} style={floatingStyles} role="tooltip">
						{item.title} • {formatDate(item.createdAt)}
					</Styled.Tooltip>
				)}
			</Portal>
		</Styled.BoardsItem>
	);
};
