import {useSearchParams} from 'react-router-dom';

export const useBoardId = () => {
	const [searchParams] = useSearchParams();
	return searchParams.get('id') ?? undefined;
};
