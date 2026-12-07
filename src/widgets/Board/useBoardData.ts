import {useQuery} from '@tanstack/react-query';

import {getSections} from './api';
import {useBoardId} from './useBoardId';

export const useBoardData = () => {
	const currentBoardId = useBoardId();

	const {
		data: sectionsData,
		isFetching,
		isLoading,
		error,
	} = useQuery({
		queryKey: ['sections', currentBoardId],
		queryFn: () => getSections(currentBoardId ?? ''),
		initialData: {boardTitle: '', sections: []},
		enabled: !!currentBoardId,
	});

	return {boardTitle: sectionsData?.boardTitle ?? '', sectionsData, isFetching, isLoading, error};
};
