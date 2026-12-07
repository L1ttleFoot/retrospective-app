import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ChevronDown, LayoutTemplate, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

import {useTemplates} from '@/store/useTemplates';
import {IconButton} from '@/ui/IconButton';

import {Template} from '../../AddSections.types';
import {deleteTemplate} from '../../api';
import {useSectionsTemplatesData} from '../useSectionsTemplates';
import * as Styled from './TemplatesList.styled';

export const TemplatesList = () => {
	const [isOpen, setIsOpen] = useState(false);

	const dropdownRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside);

		return () => {
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, []);

	const queryClient = useQueryClient();

	const {templatesData} = useSectionsTemplatesData();

	const {selectedTemplate, setSelectedTemplate} = useTemplates();

	const activeTemplate = templatesData.templates.find((t) => t.id === selectedTemplate);

	const {mutate} = useMutation({
		mutationFn: deleteTemplate,
		onMutate: async (deletedId: Template['id']) => {
			await queryClient.cancelQueries({queryKey: ['templates']});

			const previousData = queryClient.getQueryData<{templates: Template[]}>(['templates']);

			queryClient.setQueryData<{templates: Template[]}>(['templates'], (old) => {
				if (!old) return {templates: []};

				return {...old, templates: old.templates.filter((template) => template.id !== deletedId)};
			});

			return {previousData};
		},
		onError: (_err, _deletedId, context) => {
			if (context?.previousData) {
				queryClient.setQueryData(['templates'], context.previousData);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({queryKey: ['templates']});
		},
	});

	const handleDelete = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, id: Template['id']) => {
		e.stopPropagation();
		if (selectedTemplate === id) {
			setSelectedTemplate(null);
		}
		mutate(id);
	};

	const handleSelect = (id: Template['id']) => {
		setSelectedTemplate(id);
		setIsOpen(false);
	};

	return (
		<Styled.TemplatesList ref={dropdownRef}>
			<Styled.DropdownTrigger $isOpen={isOpen} onClick={() => setIsOpen((o) => !o)}>
				<Styled.DropdownTriggerLabel>
					<LayoutTemplate />
					{activeTemplate?.title ?? 'Выберите шаблон'}
				</Styled.DropdownTriggerLabel>
				<ChevronDown />
			</Styled.DropdownTrigger>

			{isOpen && (
				<Styled.DropdownMenu>
					{templatesData.templates.length === 0 ? (
						<Styled.EmptyState>
							<LayoutTemplate size={22} />
							<Styled.EmptyTitle>Нет сохраненных шаблонов</Styled.EmptyTitle>
							<Styled.EmptySubtitle>
								Настройте секции ниже и сохраните свой первый шаблон
							</Styled.EmptySubtitle>
						</Styled.EmptyState>
					) : (
						templatesData.templates.map((template) => (
							<Styled.TemplateItem
								key={template.id}
								$isSelected={selectedTemplate === template.id}
								onClick={() => handleSelect(template.id)}
							>
								<Styled.TemplateInfo>
									<Styled.TemplateTitle>{template.title}</Styled.TemplateTitle>
									<Styled.SectionTags>
										{template.sections.map((section, idx) => (
											<Styled.SectionTag key={section.id ?? `${template.id}-${idx}`}>
												<Styled.SectionDot $color={section.color} />
												<span>{section.title}</span>
											</Styled.SectionTag>
										))}
									</Styled.SectionTags>
								</Styled.TemplateInfo>
								<IconButton
									size="verySmall"
									withTheme={true}
									onClick={(e) => handleDelete(e, template.id)}
								>
									<X />
								</IconButton>
							</Styled.TemplateItem>
						))
					)}
				</Styled.DropdownMenu>
			)}
		</Styled.TemplatesList>
	);
};
