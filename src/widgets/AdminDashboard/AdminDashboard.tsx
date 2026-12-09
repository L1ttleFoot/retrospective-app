import {useState} from 'react';

import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {Tab} from '@/ui/Tab/Tab';
import {Table, TableProps} from '@/ui/Table/Table';

import * as style from './AdminDashboard.css';
import {CreateReaction} from './CreateReaction';
import {useAdminDashboard} from './useAdminDashboard';

export const AdminDashboard = () => {
	const [model, setModel] = useState<'user' | 'role' | 'reaction' | undefined>('role');

	const {data} = useAdminDashboard({model});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setModel(e.target.value as 'user' | 'role' | 'reaction');
	};

	const tabs = [
		{label: 'Роли', value: 'role'},
		{label: 'Полльзователи', value: 'user'},
		{label: 'Реакции', value: 'reaction'},
	] as const;

	return (
		<div className={style.adminDashboard}>
			<div className={style.dashboardHeader}>Admin Dashboard</div>
			<div className={style.dashboardBody}>
				<div className={style.tabs}>
					{tabs.map((tab) => (
						<Tab
							key={tab.value}
							name="AdminTabs"
							value={tab.value}
							checked={model === tab.value}
							label={tab.label}
							onChange={handleChange}
						/>
					))}
				</div>
				{data && <Table data={data as unknown as TableProps['data']} />}
			</div>

			{model === 'role' && (
				<div className={style.createWrapper}>
					<h3>Создать роль</h3>
					<div className={style.createActions}>
						<Input />
						<Button>Создать</Button>
					</div>
				</div>
			)}
			{model === 'user' && (
				<div className={style.createWrapper}>
					<h3>Создать пользователя</h3>
					<div className={style.createActions}>
						<Input />
						<Input />
						<Input />
						<Button>Создать</Button>
					</div>
				</div>
			)}
			{model === 'reaction' && <CreateReaction />}
		</div>
	);
};
