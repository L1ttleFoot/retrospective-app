import api from '@/src/api/axios';
import {UserDataType} from '@/store/useAuth';

export const loginAsGuest = async ({displayName}: {displayName: string}): Promise<UserDataType> => {
	const response = await api.post('/api/auth/guest', {displayName}, {withCredentials: true});

	return response.data;
};
