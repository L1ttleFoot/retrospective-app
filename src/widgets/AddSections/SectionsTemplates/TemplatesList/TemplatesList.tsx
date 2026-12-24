import {useMutation, useQueryClient} from '@tanstack/react-query';
import {ChevronDown, LayoutTemplate, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';

import {useTemplates} from '@/store/useTemplates';
import {IconButton} from '@/ui/IconButton';

import {Template} from '../../AddSections.types';
import {deleteTemplate} from '../../api';
import {useSectionsTemplatesData} from '../useSectionsTemplates';
import * as styles from './TemplatesList.css';

export const TemplatesList = () => {
	const [isOpen, setIsOpen] = useState(false);

	const dropdownRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsOpen(false);
			}
		};

		document.addEventListener('mousedown', handleClickOutside, true);

		return () => {
			document.removeEventListener('mousedown', handleClickOutside, true);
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
		<div className={styles.templatesList} ref={dropdownRef}>
			<div className={styles.dropdownTrigger({open: isOpen})} onClick={() => setIsOpen((o) => !o)}>
				<div className={styles.dropdownTriggerLabel}>
					<LayoutTemplate />
					{activeTemplate?.title ?? 'Выберите шаблон'}
				</div>
				<span className={styles.chevron({open: isOpen})}>
					<ChevronDown />
				</span>
			</div>

			{isOpen && (
				<div className={styles.dropdownMenu}>
					{templatesData.templates.length === 0 ? (
						<div className={styles.emptyState}>
							<span className={styles.emptyIcon}>
								<LayoutTemplate size={22} />
							</span>
							<div className={styles.emptyTitle}>Нет сохраненных шаблонов</div>
							<div className={styles.emptySubtitle}>
								Настройте секции ниже и сохраните свой первый шаблон
							</div>
						</div>
					) : (
						templatesData.templates.map((template) => (
							<div
								key={template.id}
								className={styles.templateItem({selected: selectedTemplate === template.id})}
								onClick={() => handleSelect(template.id)}
							>
								<div className={styles.templateInfo}>
									<div className={styles.templateTitle}>{template.title}</div>
									<div className={styles.sectionTags}>
										{template.sections.map((section, idx) => (
											<div
												className={styles.sectionTag}
												key={section.id ?? `${template.id}-${idx}`}
											>
												<div
													className={styles.sectionDot}
													style={{backgroundColor: section.color}}
												/>
												<span>{section.title}</span>
											</div>
										))}
									</div>
								</div>
								<IconButton
									size="verySmall"
									withTheme={true}
									onClick={(e) => handleDelete(e, template.id)}
								>
									<X />
								</IconButton>
							</div>
						))
					)}
				</div>
			)}
		</div>
	);
};
