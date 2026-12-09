import {useQuery} from '@tanstack/react-query';

import {getSections} from '../api';
import {useBoardId} from './useBoardId';

export const useBoardData = () => {
	const currentBoardId = useBoardId();

	const {
		data: sectionsData,
		isPending,
		error,
	} = useQuery({
		queryKey: ['sections', currentBoardId],
		queryFn: () => getSections(currentBoardId ?? ''),
		enabled: !!currentBoardId,
	});

	return {boardTitle: sectionsData?.boardTitle ?? '', sectionsData, isPending, error};
};
