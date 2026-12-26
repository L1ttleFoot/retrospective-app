import {Pencil, Trash2} from 'lucide-react';
import {useState} from 'react';
import {useForm} from 'react-hook-form';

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
import {useCreateReaction, useDeleteReaction, useUpdateReaction} from '../hooks';
import type {AdminReaction} from '../types';

export type ReactionsSectionProps = {
	reactions: AdminReaction[];
	isLoading: boolean;
	error: unknown;
	onRetry: () => void;
};

type DrawerState = {mode: 'create'} | {mode: 'edit'; reaction: AdminReaction} | null;
type ReactionFormValues = {name: string; char: string};

const NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/;
const NAME_ERROR = 'Название реакции: латиница, цифры, _ и -, начинается с буквы (до 32)';
const CHAR_ERROR = 'Укажите символ (1–8 знаков)';

type ReactionFormProps = {reaction?: AdminReaction; onClose: () => void};

const ReactionForm = ({reaction, onClose}: ReactionFormProps) => {
	const createReaction = useCreateReaction();
	const updateReaction = useUpdateReaction();
	const isPending = reaction ? updateReaction.isPending : createReaction.isPending;
	const {
		register,
		clearErrors,
		handleSubmit,
		setError,
		formState: {errors},
	} = useForm<ReactionFormValues>({
		mode: 'onSubmit',
		defaultValues: {name: reaction?.name ?? '', char: reaction?.char ?? ''},
	});

	const onSubmit = async (values: ReactionFormValues) => {
		clearErrors();

		try {
			if (reaction) {
				await updateReaction.mutateAsync({id: reaction.id, char: values.char.trim()});
				toasts.success('Реакция сохранена');
			} else {
				await createReaction.mutateAsync({name: values.name.trim(), char: values.char.trim()});
				toasts.success('Реакция создана');
			}
			onClose();
		} catch (err) {
			setError('root', {type: 'server', message: getAdminErrorMessage(err)});
		}
	};

	return (
		<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
			<Input
				label="Название"
				placeholder="thumbsUp"
				autoComplete="off"
				readOnly={!!reaction}
				style={reaction ? {color: themeVars.colorSecond, cursor: 'default'} : undefined}
				error={!!errors.name}
				errorText={errors.name?.message}
				{...register('name', {validate: (value) => NAME_PATTERN.test(value.trim()) || NAME_ERROR})}
			/>
			<Input
				label="Символ"
				autoComplete="off"
				error={!!errors.char}
				errorText={errors.char?.message}
				{...register('char', {
					validate: (value) => {
						const length = Array.from(value.trim()).length;

						return (length >= 1 && length <= 8) || CHAR_ERROR;
					},
				})}
			/>
			{errors.root?.message && (
				<div className={style.fieldError} role="alert">
					{errors.root.message}
				</div>
			)}
			<div className={style.formActions}>
				<Button type="submit" disabled={isPending}>
					{reaction ? 'Сохранить' : 'Создать'}
				</Button>
			</div>
		</form>
	);
};

type ReactionRowProps = {
	reaction: AdminReaction;
	onEdit: (reaction: AdminReaction) => void;
	onDelete: (reaction: AdminReaction) => void;
};

const ReactionRow = ({reaction, onEdit, onDelete}: ReactionRowProps) => {
	const inUse = reaction.usageCount > 0;

	return (
		<tr>
			<td className={style.td}>
				<span className={style.mono}>{reaction.name}</span>
			</td>
			<td className={style.td}>{reaction.char}</td>
			<td className={style.td}>{reaction.usageCount}</td>
			<td className={`${style.td} ${style.actionsCell}`}>
				<div className={style.rowActions}>
					<IconButton
						size="small"
						withTheme
						aria-label={`Изменить реакцию ${reaction.name}`}
						onClick={() => onEdit(reaction)}
					>
						<Pencil size={16} aria-hidden="true" />
					</IconButton>
					<IconButton
						size="small"
						color={themeVars.colors.error}
						aria-label={`Удалить реакцию ${reaction.name}`}
						title={inUse ? 'Нельзя удалить реакцию: её уже ставили' : undefined}
						disabled={inUse}
						onClick={() => onDelete(reaction)}
					>
						<Trash2 size={16} aria-hidden="true" />
					</IconButton>
				</div>
			</td>
		</tr>
	);
};

type ReactionsDrawerProps = {drawer: NonNullable<DrawerState>; onClose: () => void};

const ReactionsDrawer = ({drawer, onClose}: ReactionsDrawerProps) => (
	<Drawer title={drawer.mode === 'create' ? 'Новая реакция' : 'Изменить реакцию'} onClose={onClose}>
		<ReactionForm
			key={drawer.mode === 'edit' ? drawer.reaction.id : 'create'}
			reaction={drawer.mode === 'edit' ? drawer.reaction : undefined}
			onClose={onClose}
		/>
	</Drawer>
);

export const ReactionsSection = ({reactions, isLoading, error, onRetry}: ReactionsSectionProps) => {
	const [query, setQuery] = useState('');
	const [drawer, setDrawer] = useState<DrawerState>(null);
	const [deleting, setDeleting] = useState<AdminReaction | null>(null);
	const deleteReaction = useDeleteReaction();

	const normalizedQuery = query.trim().toLowerCase();
	const filteredReactions = normalizedQuery
		? reactions.filter((reaction) =>
				[reaction.name, reaction.char].some((value) =>
					value.toLowerCase().includes(normalizedQuery),
				),
			)
		: reactions;

	const handleConfirmDelete = async () => {
		if (!deleting) return;

		const reaction = deleting;

		try {
			await deleteReaction.mutateAsync(reaction.id);
			toasts.success('Реакция удалена');
		} catch (err) {
			toasts.error(getAdminErrorMessage(err));
		} finally {
			setDeleting(null);
		}
	};

	return (
		<>
			<div className={style.sectionHead}>
				<h2 className={style.sectionTitle}>Реакции</h2>
				<span className={style.sectionCount}>· {filteredReactions.length}</span>
				<div className={style.sectionActions}>
					<input
						className={style.searchInput}
						type="search"
						aria-label="Поиск по реакциям"
						placeholder="Поиск по названию или символу"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
					/>
					<Button compact type="button" onClick={() => setDrawer({mode: 'create'})}>
						+ Реакция
					</Button>
				</div>
			</div>

			{isLoading ? (
				<LoadingSpiner />
			) : error ? (
				<ErrorState error={error} onRetry={onRetry} />
			) : filteredReactions.length === 0 ? (
				<p className={style.empty}>
					{normalizedQuery ? `Ничего не найдено по запросу «${query.trim()}»` : 'Пока пусто…'}
				</p>
			) : (
				<div className={style.tableWrap}>
					<table className={style.table}>
						<thead>
							<tr>
								<th className={style.th}>Название</th>
								<th className={style.th}>Символ</th>
								<th className={style.th}>Использований</th>
								<th className={style.th}>Действия</th>
							</tr>
						</thead>
						<tbody>
							{filteredReactions.map((reaction) => (
								<ReactionRow
									key={reaction.id}
									reaction={reaction}
									onEdit={(item) => setDrawer({mode: 'edit', reaction: item})}
									onDelete={setDeleting}
								/>
							))}
						</tbody>
					</table>
				</div>
			)}

			{drawer && <ReactionsDrawer drawer={drawer} onClose={() => setDrawer(null)} />}

			{deleting && (
				<ConfirmDialog
					title="Удалить реакцию?"
					message={`Реакция «${deleting.name}» исчезнет из пикера на доске и с карточек сообщений.`}
					isPending={deleteReaction.isPending}
					onCancel={() => setDeleting(null)}
					onConfirm={() => {
						void handleConfirmDelete();
					}}
				/>
			)}
		</>
	);
};
