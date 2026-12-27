import {useQuery} from '@tanstack/react-query';

import {getReactions} from './api';

export const useReactionsData = () => {
	const {data} = useQuery({queryKey: ['reactions'], queryFn: getReactions});

	return {reactions: data};
};
