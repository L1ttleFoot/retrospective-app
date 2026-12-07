import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Bookmark, ChevronRight, X} from 'lucide-react';
import {useState} from 'react';
import {useFormContext} from 'react-hook-form';

import {theme} from '@/src/theme';
import {useTemplates} from '@/store/useTemplates';
import {toasts} from '@/store/useToasts';
import {Button} from '@/ui/Button';
import {Header} from '@/ui/Header/Header';
import {IconButton} from '@/ui/IconButton';
import {Input} from '@/ui/Input';

import {Template} from '../../AddSections.types';
import {createTemplate} from '../../api';
import {SectionsForm} from '../../CreateSections/CreateSections';
import * as Styled from './CreateTemplate.styled';

export const CreateTemplate = () => {
	const client = useQueryClient();
	const [isEditing, setIsEditing] = useState(false);
	const [templateTitle, setTemplateTitle] = useState('');
	const [isTouched, setIsTouched] = useState(false);

	const setSelectedTemplate = useTemplates((state) => state.setSelectedTemplate);

	const error = isTouched && !templateTitle.trim();

	const {trigger, getValues} = useFormContext<SectionsForm>();

	const {mutate: mutateTemplates} = useMutation({
		mutationFn: createTemplate,
		onSuccess: (newTemplate) => {
			setTemplateTitle('');
			setIsTouched(false);
			setIsEditing(false);

			client.setQueryData<{templates: Template[]}>(['templates'], (old) => ({
				templates: old ? [...old.templates, newTemplate] : [newTemplate],
			}));

			setSelectedTemplate(newTemplate.id);

			client.invalidateQueries({queryKey: ['templates']});
			toasts.success('Шаблон успешно сохранен');
		},
	});

	const handleSaveTemplate = async () => {
		const isSectionsValid = await trigger('sections');
		const isTitleValid = templateTitle.trim();

		if (!isTitleValid) {
			setIsTouched(true);
		}

		if (!isSectionsValid || !isTitleValid) return;

		const sections = getValues('sections');
		mutateTemplates({
			title: templateTitle.trim(),
			sections: sections.map((s) => ({title: s.title, color: s.color})),
		});
	};

	const handleCancel = () => {
		setIsEditing(false);
		setTemplateTitle('');
		setIsTouched(false);
	};

	if (isEditing) {
		return (
			<Styled.CreateTemplateWrapper>
				<Styled.SaveTemplateRow>
					<Input
						id="template-title"
						autoFocus
						error={error}
						value={templateTitle}
						onChange={(e) => setTemplateTitle(e.target.value)}
						onBlur={() => setIsTouched(true)}
						placeholder="Название шаблона"
					/>
					<Button type="button" variant="outline" onClick={handleSaveTemplate}>
						Сохранить
					</Button>
					<IconButton
						aria-label="Отменить сохранение шаблона"
						size="verySmall"
						withTheme={true}
						onClick={handleCancel}
					>
						<X />
					</IconButton>
				</Styled.SaveTemplateRow>
			</Styled.CreateTemplateWrapper>
		);
	}

	return (
		<Styled.CreateTemplateWrapper>
			<Styled.CreateTemplate onClick={() => setIsEditing(true)}>
				<Bookmark color={theme.colors.primary} />
				<Header
					title="Сохранить как шаблон"
					subtitle="Сохранить текущие секции для новых досок"
					level={2}
				/>
				<ChevronRight style={{marginLeft: 'auto'}} />
			</Styled.CreateTemplate>
		</Styled.CreateTemplateWrapper>
	);
};
