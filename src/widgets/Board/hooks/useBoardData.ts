import {useQuery} from '@tanstack/react-query';

import {getBoard} from '../api';
import {useBoardId} from './useBoardId';

export const useBoardData = () => {
	const currentBoardId = useBoardId();

	const {
		data: boardData,
		isPending,
		error,
		refetch,
	} = useQuery({
		queryKey: ['board', currentBoardId],
		queryFn: () => getBoard(currentBoardId ?? ''),
		enabled: !!currentBoardId,
	});

	return {boardData, isPending, error, refetch};
};
