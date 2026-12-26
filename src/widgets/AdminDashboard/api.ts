import axios from 'axios';

import api from '@/src/api/axios';

import type {AdminReaction, AdminRole, AdminUser} from './types';

export const adminKeys = {
	users: ['admin', 'users'] as const,
	roles: ['admin', 'roles'] as const,
	reactions: ['admin', 'reactions'] as const,
};

export const getUsers = async (): Promise<AdminUser[]> => {
	const response = await api.get<{users: AdminUser[]}>('/api/admin/users');

	return response.data.users;
};

export const createUser = async (data: {
	username: string;
	password: string;
	roleIds: number[];
}): Promise<AdminUser> => {
	const response = await api.post<AdminUser>('/api/admin/users', data);

	return response.data;
};

export const updateUserRoles = async (data: {
	id: string;
	roleIds: number[];
}): Promise<AdminUser> => {
	const response = await api.patch<AdminUser>(`/api/admin/users/${data.id}/roles`, {
		roleIds: data.roleIds,
	});

	return response.data;
};

export const getRoles = async (): Promise<AdminRole[]> => {
	const response = await api.get<{roles: AdminRole[]}>('/api/admin/roles');

	return response.data.roles;
};

export const createRole = async (value: string): Promise<AdminRole> => {
	const response = await api.post<AdminRole>('/api/admin/roles', {value});

	return response.data;
};

export const updateRole = async (data: {id: number; value: string}): Promise<AdminRole> => {
	const response = await api.patch<AdminRole>(`/api/admin/roles/${data.id}`, {value: data.value});

	return response.data;
};

export const deleteRole = async (id: number): Promise<void> => {
	await api.delete(`/api/admin/roles/${id}`);
};

export const getReactions = async (): Promise<AdminReaction[]> => {
	const response = await api.get<{reactions: AdminReaction[]}>('/api/admin/reactions');

	return response.data.reactions;
};

export const createReaction = async (data: {
	name: string;
	char: string;
}): Promise<AdminReaction> => {
	const response = await api.post<AdminReaction>('/api/admin/reactions', data);

	return response.data;
};

export const updateReaction = async (data: {id: number; char: string}): Promise<AdminReaction> => {
	const response = await api.patch<AdminReaction>(`/api/admin/reactions/${data.id}`, {
		char: data.char,
	});

	return response.data;
};

export const deleteReaction = async (id: number): Promise<void> => {
	await api.delete(`/api/admin/reactions/${id}`);
};

export const getAdminErrorMessage = (error: unknown): string => {
	if (axios.isAxiosError(error)) {
		const data = error.response?.data as {error?: unknown} | undefined;
		if (typeof data?.error === 'string') {
			return data.error;
		}
	}

	return 'Не удалось выполнить действие';
};
