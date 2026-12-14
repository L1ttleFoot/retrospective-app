import {useMutation, useQueryClient} from '@tanstack/react-query';
import {PlusCircle, X} from 'lucide-react';
import {useState} from 'react';
import {useFieldArray, useForm, useWatch} from 'react-hook-form';

import {toasts} from '@/store/useToasts';
import {Backdrop} from '@/ui/Backdrop';
import {Button} from '@/ui/Button';
import {Divider} from '@/ui/Divider';
import {Header} from '@/ui/Header/Header';
import {IconButton} from '@/ui/IconButton';
import {Input} from '@/ui/Input';
import {Portal} from '@/ui/Portal';

import {ColorPicker} from '../AddSections/ColorPicker';
import {colorsList} from '../AddSections/ColorPicker/ColorPicker.consts';
import {TBoard} from '../Board/api';
import {BoardStructureSection, updateBoardStructure} from './api';
import * as style from './EditBoard.css';

type EditBoardForm = {title: string; sections: BoardStructureSection[]};

export type EditBoardProps = {board: TBoard; handleClose: () => void};

export const EditBoard = ({board, handleClose}: EditBoardProps) => {
	const queryClient = useQueryClient();
	const [pending, setPending] = useState<EditBoardForm | null>(null);

	const {
		control,
		register,
		handleSubmit,
		reset,
		setValue,
		formState: {errors},
	} = useForm<EditBoardForm>({
		mode: 'onSubmit',
		defaultValues: {
			title: board.title,
			sections: board.sections.map(({id, title, color}) => ({id, title, color})),
		},
	});

	// keyName: 'key', иначе react-hook-form перезапишет id секции своими ключами
	const {fields, append, remove} = useFieldArray({control, name: 'sections', keyName: 'key'});
	const watchedSections = useWatch({control, name: 'sections'}) ?? [];

	const {mutate, isPending} = useMutation({
		mutationFn: (values: EditBoardForm) => updateBoardStructure({boardId: board.id, ...values}),
		onSuccess: () => {
			queryClient.invalidateQueries({queryKey: ['board', board.id]});
			queryClient.invalidateQueries({queryKey: ['boards']});
			handleClose();
		},
		onError: () => toasts.error('Не удалось сохранить доску'),
	});

	const removedSections = (data: EditBoardForm) =>
		board.sections.filter((section) => !data.sections.some((item) => item.id === section.id));

	const onSubmit = (data: EditBoardForm) => {
		const normalized = {
			title: data.title.trim(),
			sections: data.sections.map(({id, title, color}) => ({id, title: title.trim(), color})),
		};

		if (removedSections(normalized).length) {
			setPending(normalized);
			return;
		}

		mutate(normalized);
	};

	// «Отмена» отменяет только удаление: правки и новые строки остаются,
	// удалённые возвращаются на исходные позиции, новые — в конец
	const handleCancelPending = () => {
		if (!pending) return;

		const restored = board.sections.map(
			(orig) => pending.sections.find((item) => item.id === orig.id) ?? orig,
		);
		const added = pending.sections.filter(
			(item) => !board.sections.some((orig) => orig.id === item.id),
		);

		reset({title: pending.title, sections: [...restored, ...added]});
		setPending(null);
	};

	const onAdd = () => {
		append({id: crypto.randomUUID(), title: '', color: colorsList.gray});
	};

	const setColor = (index: number, color: string) => {
		setValue(`sections.${index}.color`, color);
	};

	return (
		<Portal>
			<Backdrop onClose={handleClose}>
				{pending ? (
					<div className={style.editBoard}>
						<Header title="Удаление секций" subtitle="Действие нельзя отменить" />
						<Divider />

						<p className={style.confirmText}>
							Вместе с секциями{' '}
							{removedSections(pending)
								.map(({title}) => `«${title}»`)
								.join(', ')}{' '}
							удалятся все их сообщения.
						</p>

						<Divider />

						<div className={style.controlButtons}>
							<Button variant="outline" type="button" onClick={handleCancelPending}>
								Отмена
							</Button>

							<Button type="button" disabled={isPending} onClick={() => mutate(pending)}>
								Сохранить и удалить
							</Button>
						</div>
					</div>
				) : (
					<form className={style.editBoard} onSubmit={handleSubmit(onSubmit)}>
						<Header title="Настройки доски" subtitle="Название и секции" />
						<Divider />

						<Input
							label="Название доски"
							{...register('title', {required: true, validate: (value) => value.trim().length > 0})}
							error={!!errors.title}
						/>

						<div className={style.sectionsConfig}>
							{fields.map((field, index) => {
								const title = watchedSections[index]?.title ?? '';

								return (
									<div className={style.sectionConfigRow} key={field.key}>
										<Input
											aria-label={title ? `Название секции «${title}»` : 'Название секции'}
											{...register(`sections.${index}.title`, {
												required: true,
												validate: (value) => value.trim().length > 0,
											})}
											error={!!errors.sections?.[index]?.title}
										/>
										<ColorPicker
											currentColor={watchedSections[index]?.color}
											index={index}
											setColor={setColor}
											label={`Цвет секции «${title}»`}
										/>

										<IconButton
											size="verySmall"
											withTheme={true}
											aria-label={`Удалить секцию «${title}»`}
											onClick={() => remove(index)}
										>
											<X />
										</IconButton>
									</div>
								);
							})}

							<Button variant="outline" type="button" fullWidth onClick={onAdd}>
								<PlusCircle /> Добавить секцию
							</Button>
						</div>

						<Divider />

						<div className={style.controlButtons}>
							<Button variant="outline" type="button" onClick={handleClose}>
								Отмена
							</Button>

							<Button type="submit" disabled={isPending}>
								Сохранить
							</Button>
						</div>
					</form>
				)}
			</Backdrop>
		</Portal>
	);
};
