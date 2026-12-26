import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';

import {
	adminKeys,
	createReaction,
	createRole,
	createUser,
	deleteReaction,
	deleteRole,
	getReactions,
	getRoles,
	getUsers,
	updateReaction,
	updateRole,
	updateUserRoles,
} from './api';

export const useAdminUsers = () => useQuery({queryKey: adminKeys.users, queryFn: getUsers});

export const useAdminRoles = () => useQuery({queryKey: adminKeys.roles, queryFn: getRoles});

export const useAdminReactions = () =>
	useQuery({queryKey: adminKeys.reactions, queryFn: getReactions});

export const useCreateUser = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createUser,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.users});
			queryClient.invalidateQueries({queryKey: adminKeys.roles});
		},
	});
};

export const useUpdateUserRoles = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: updateUserRoles,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.users});
			queryClient.invalidateQueries({queryKey: adminKeys.roles});
		},
	});
};

export const useCreateRole = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createRole,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.roles});
			queryClient.invalidateQueries({queryKey: adminKeys.users});
		},
	});
};

export const useUpdateRole = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: updateRole,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.roles});
			queryClient.invalidateQueries({queryKey: adminKeys.users});
		},
	});
};

export const useDeleteRole = () => {
	const queryClient = useQueryClient();
	const invalidate = () => {
		queryClient.invalidateQueries({queryKey: adminKeys.roles});
		queryClient.invalidateQueries({queryKey: adminKeys.users});
	};

	return useMutation({mutationFn: deleteRole, onSuccess: invalidate, onError: invalidate});
};

export const useCreateReaction = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createReaction,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.reactions});
		},
	});
};

export const useUpdateReaction = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: updateReaction,
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: adminKeys.reactions});
		},
	});
};

export const useDeleteReaction = () => {
	const queryClient = useQueryClient();
	const invalidate = () => {
		queryClient.invalidateQueries({queryKey: adminKeys.reactions});
	};

	return useMutation({mutationFn: deleteReaction, onSuccess: invalidate, onError: invalidate});
};
