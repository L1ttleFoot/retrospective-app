export type AdminRoleValue = {id: number; role: string};

export type AdminRole = AdminRoleValue & {usersCount: number; isSystem?: boolean};

export type AdminUser = {
	id: string;
	username: string;
	displayName: string;
	isGuest: boolean;
	roles: string[];
};

export type AdminReaction = {id: number; name: string; char: string; usageCount: number};

export type AdminSection = 'users' | 'roles' | 'reactions';
