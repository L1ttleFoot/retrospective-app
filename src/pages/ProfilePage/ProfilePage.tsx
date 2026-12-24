import {ChevronLeft} from 'lucide-react';
import {useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {Link, useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import api from '@/src/api/axios';
import {Settings} from '@/src/widgets/Settings';
import {useAuth} from '@/store/useAuth';
import {toasts} from '@/store/useToasts';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';

import * as style from './ProfilePage.css';

type ProfileInputs = {displayName: string};

const MAX_LENGTH = 50;

export const ProfilePage = () => {
	const {userData, setUserData, logout} = useAuth();
	const navigate = useNavigate();

	const [isPending, setPending] = useState(false);

	const {register, handleSubmit, watch, reset} = useForm<ProfileInputs>({
		defaultValues: {displayName: userData?.displayName ?? ''},
	});

	const displayName = watch('displayName') ?? '';

	const onSubmit: SubmitHandler<ProfileInputs> = async ({displayName: value}) => {
		if (isPending) return;

		const trimmed = value.trim();

		setPending(true);

		try {
			await api.patch('/api/users', {displayName: trimmed});

			if (userData) {
				setUserData({...userData, displayName: trimmed});
			}

			reset({displayName: trimmed});

			toasts.success('Имя сохранено');
		} catch {
			toasts.error('Не удалось сохранить имя');
		} finally {
			setPending(false);
		}
	};

	const handleLogout = async () => {
		await logout();
		navigate('/');
	};

	if (!userData) {
		return null;
	}

	const visibleName = userData.displayName?.trim() || userData.username;
	const letter = visibleName.charAt(0).toUpperCase();

	return (
		<div className={style.page}>
			<header className={style.header}>
				<Link className={style.backLink} to={ROUTES.HOME}>
					<ChevronLeft size={15} aria-hidden="true" />К доскам
				</Link>
				<h1 className={style.pageTitle}>Профиль</h1>
				<div className={style.settings}>
					<Settings />
				</div>
			</header>

			<section className={style.card}>
				<div className={style.identity}>
					<div className={style.avatar}>{letter}</div>
					<div>
						<div className={style.name}>{visibleName}</div>
						<div className={style.login}>@{userData.username}</div>
					</div>
				</div>

				<div className={style.divider} />

				<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
					<div className={style.labelRow}>
						<label className={style.label} htmlFor="displayName">
							Отображаемое имя
						</label>
						<span className={style.counter} aria-live="polite">
							{displayName.length} / {MAX_LENGTH}
						</span>
					</div>
					<Input
						id="displayName"
						autoComplete="nickname"
						maxLength={MAX_LENGTH}
						aria-describedby="displayName-hint"
						{...register('displayName')}
					/>
					<div className={style.hint} id="displayName-hint">
						Так вас видят в профиле и в меню аккаунта. Если оставить пустым — покажем логин.
					</div>
					<div className={style.actions}>
						<Button type="submit" disabled={isPending}>
							{isPending ? 'Сохраняем…' : 'Сохранить'}
						</Button>
					</div>
				</form>
			</section>

			<section className={style.card}>
				<h2 className={style.sectionTitle}>Аккаунт</h2>
				<dl className={style.list}>
					<div className={style.item}>
						<dt className={style.itemLabel}>Логин</dt>
						<dd className={style.itemValue}>{userData.username}</dd>
					</div>
				</dl>
				<div className={style.logoutRow}>
					<Button variant="outline" onClick={handleLogout}>
						Выйти из аккаунта
					</Button>
				</div>
			</section>
		</div>
	);
};
