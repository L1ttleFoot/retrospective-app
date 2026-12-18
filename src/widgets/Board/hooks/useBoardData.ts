import {useQuery} from '@tanstack/react-query';

import {useAuth} from '@/store/useAuth';

import {getBoard} from '../api';
import {useBoardId} from './useBoardId';

export const useBoardData = () => {
	const currentBoardId = useBoardId();
	const {isAuth} = useAuth();

	const {
		data: boardData,
		isPending,
		error,
		refetch,
	} = useQuery({
		queryKey: ['board', currentBoardId],
		queryFn: () => getBoard(currentBoardId ?? ''),
		enabled: !!currentBoardId && isAuth,
	});

	return {boardData, isPending, error, refetch};
};
