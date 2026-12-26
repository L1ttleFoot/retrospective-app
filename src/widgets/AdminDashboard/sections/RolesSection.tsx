import {Pencil, Trash2} from 'lucide-react';
import {useState} from 'react';
import {useController, useForm} from 'react-hook-form';

import {themeVars} from '@/src/theme.css';
import {toasts} from '@/store/useToasts';
import {Button} from '@/ui/Button';
import {ErrorState} from '@/ui/ErrorState';
import {IconButton} from '@/ui/IconButton';
import {Input} from '@/ui/Input';
import {LoadingSpiner} from '@/ui/LoadingSpiner';

import * as style from '../AdminDashboard.css';
import {getAdminErrorMessage} from '../api';
import {ConfirmDialog} from '../ConfirmDialog';
import {Drawer} from '../Drawer';
import {useCreateRole, useDeleteRole, useUpdateRole} from '../hooks';
import type {AdminRole} from '../types';

export type RolesSectionProps = {
	roles: AdminRole[];
	isLoading: boolean;
	error: unknown;
	onRetry: () => void;
};

type DrawerState = {mode: 'create'} | {mode: 'edit'; role: AdminRole} | null;
type RoleFormValues = {value: string};

const ROLE_PATTERN = /^[A-Z][A-Z0-9_]{1,29}$/;
const ROLE_ERROR = 'Название роли: 2–30 символов, латиница, цифры и _, первая — буква';

type RoleFormProps = {role?: AdminRole; onClose: () => void};

const RoleForm = ({role, onClose}: RoleFormProps) => {
	const createRole = useCreateRole();
	const updateRole = useUpdateRole();
	const isPending = role ? updateRole.isPending : createRole.isPending;
	const {
		control,
		clearErrors,
		handleSubmit,
		setError,
		formState: {errors},
	} = useForm<RoleFormValues>({
		mode: 'onSubmit',
		defaultValues: {value: role ? role.role.toUpperCase() : ''},
	});
	const {field} = useController({
		name: 'value',
		control,
		rules: {validate: (value) => ROLE_PATTERN.test(value.trim()) || ROLE_ERROR},
	});

	const onSubmit = async ({value}: RoleFormValues) => {
		clearErrors();
		const trimmedValue = value.trim();

		try {
			if (role) {
				await updateRole.mutateAsync({id: role.id, value: trimmedValue});
				toasts.success('Роль сохранена');
			} else {
				await createRole.mutateAsync(trimmedValue);
				toasts.success('Роль создана');
			}
			onClose();
		} catch (err) {
			setError('root', {type: 'server', message: getAdminErrorMessage(err)});
		}
	};

	return (
		<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
			<Input
				ref={field.ref}
				name={field.name}
				value={field.value}
				onBlur={field.onBlur}
				onChange={(event) => field.onChange(event.target.value.toUpperCase())}
				label="Название роли"
				autoComplete="off"
				error={!!errors.value}
				errorText={errors.value?.message}
			/>
			<p className={style.hint}>
				Латиница, цифры и _, 2–30 символов. Системные роли ADMIN и USER изменить нельзя.
			</p>
			{errors.root?.message && (
				<div className={style.fieldError} role="alert">
					{errors.root.message}
				</div>
			)}
			<div className={style.formActions}>
				<Button type="submit" disabled={isPending}>
					{role ? 'Сохранить' : 'Создать'}
				</Button>
			</div>
		</form>
	);
};

const isSystemRole = (role: AdminRole) =>
	role.isSystem === true || role.role === 'ADMIN' || role.role === 'USER';

type RoleRowProps = {
	role: AdminRole;
	onEdit: (role: AdminRole) => void;
	onDelete: (role: AdminRole) => void;
};

const RoleRow = ({role, onEdit, onDelete}: RoleRowProps) => {
	const inUse = role.usersCount > 0;
	const system = isSystemRole(role);

	return (
		<tr>
			<td className={style.td}>
				<div className={style.chips}>
					<span className={role.role === 'ADMIN' ? `${style.chip} ${style.chipAdmin}` : style.chip}>
						{role.role}
					</span>
					{system && <span className={style.muted}>системная</span>}
				</div>
			</td>
			<td className={style.td}>{role.usersCount === 0 ? 'никто' : role.usersCount}</td>
			<td className={`${style.td} ${style.actionsCell}`}>
				{!system && (
					<div className={style.rowActions}>
						<IconButton
							size="small"
							withTheme
							aria-label={`Изменить роль ${role.role}`}
							onClick={() => onEdit(role)}
						>
							<Pencil size={16} aria-hidden="true" />
						</IconButton>
						<IconButton
							size="small"
							color={themeVars.colors.error}
							aria-label={`Удалить роль ${role.role}`}
							title={inUse ? 'Нельзя удалить роль: она назначена пользователям' : undefined}
							disabled={inUse}
							onClick={() => onDelete(role)}
						>
							<Trash2 size={16} aria-hidden="true" />
						</IconButton>
					</div>
				)}
			</td>
		</tr>
	);
};

type RolesDrawerProps = {drawer: NonNullable<DrawerState>; onClose: () => void};

const RolesDrawer = ({drawer, onClose}: RolesDrawerProps) => (
	<Drawer title={drawer.mode === 'create' ? 'Новая роль' : 'Переименовать роль'} onClose={onClose}>
		<RoleForm
			key={drawer.mode === 'edit' ? drawer.role.id : 'create'}
			role={drawer.mode === 'edit' ? drawer.role : undefined}
			onClose={onClose}
		/>
	</Drawer>
);

export const RolesSection = ({roles, isLoading, error, onRetry}: RolesSectionProps) => {
	const [query, setQuery] = useState('');
	const [drawer, setDrawer] = useState<DrawerState>(null);
	const [deleting, setDeleting] = useState<AdminRole | null>(null);
	const deleteRole = useDeleteRole();

	const normalizedQuery = query.trim().toLowerCase();
	const filteredRoles = normalizedQuery
		? roles.filter((role) => role.role.toLowerCase().includes(normalizedQuery))
		: roles;

	const handleConfirmDelete = async () => {
		if (!deleting) return;

		const role = deleting;

		try {
			await deleteRole.mutateAsync(role.id);
			toasts.success('Роль удалена');
		} catch (err) {
			toasts.error(getAdminErrorMessage(err));
		} finally {
			setDeleting(null);
		}
	};

	return (
		<>
			<div className={style.sectionHead}>
				<h2 className={style.sectionTitle}>Роли</h2>
				<span className={style.sectionCount}>· {filteredRoles.length}</span>
				<div className={style.sectionActions}>
					<input
						className={style.searchInput}
						type="search"
						aria-label="Поиск по ролям"
						placeholder="Поиск по названию"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
					/>
					<Button compact type="button" onClick={() => setDrawer({mode: 'create'})}>
						+ Роль
					</Button>
				</div>
			</div>

			{isLoading ? (
				<LoadingSpiner />
			) : error ? (
				<ErrorState error={error} onRetry={onRetry} />
			) : filteredRoles.length === 0 ? (
				<p className={style.empty}>
					{normalizedQuery ? `Ничего не найдено по запросу «${query.trim()}»` : 'Пока пусто…'}
				</p>
			) : (
				<div className={style.tableWrap}>
					<table className={style.table}>
						<thead>
							<tr>
								<th className={style.th}>Название</th>
								<th className={style.th}>Пользователей</th>
								<th className={style.th}>Действия</th>
							</tr>
						</thead>
						<tbody>
							{filteredRoles.map((role) => (
								<RoleRow
									key={role.id}
									role={role}
									onEdit={(item) => setDrawer({mode: 'edit', role: item})}
									onDelete={setDeleting}
								/>
							))}
						</tbody>
					</table>
				</div>
			)}

			{drawer && <RolesDrawer drawer={drawer} onClose={() => setDrawer(null)} />}

			{deleting && (
				<ConfirmDialog
					title="Удалить роль?"
					message={`Роль «${deleting.role}» будет удалена без возможности восстановления.`}
					isPending={deleteRole.isPending}
					onCancel={() => setDeleting(null)}
					onConfirm={() => {
						void handleConfirmDelete();
					}}
				/>
			)}
		</>
	);
};
