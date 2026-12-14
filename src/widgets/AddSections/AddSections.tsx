import {FormProvider, useForm} from 'react-hook-form';

import {Divider} from '@/ui/Divider';
import {Header} from '@/ui/Header/Header';

import {useBoardId} from '../Board/hooks/useBoardId';
import * as style from './AddSections.css';
import {colorsList} from './ColorPicker/ColorPicker.consts';
import {CreateSections} from './CreateSections';
import {SectionsForm} from './CreateSections/CreateSections';
import {TemplatesList} from './SectionsTemplates/TemplatesList/TemplatesList';

type AddSectionsProps = {handleClose: () => void};

export const AddSections = ({handleClose}: AddSectionsProps) => {
	const currentBoardId = useBoardId();

	const methods = useForm<SectionsForm>({
		mode: 'onSubmit',
		defaultValues: {
			sections: [
				{
					id: crypto.randomUUID(),
					title: 'Что было хорошо?',
					color: colorsList.green,
					boardId: currentBoardId,
				},
				{
					id: crypto.randomUUID(),
					title: 'Что было плохо?',
					color: colorsList.red,
					boardId: currentBoardId,
				},
			],
		},
	});

	return (
		<FormProvider {...methods}>
			<div className={style.addSections}>
				<Header title="Создание секций" subtitle="Настройка структуры доски" />
				<Divider />
				<TemplatesList />
				<Divider />
				<CreateSections handleClose={handleClose} />
			</div>
		</FormProvider>
	);
};
