import {useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {useLocation, useNavigate} from 'react-router-dom';

import {ROUTES} from '@/consts/routes';
import {Settings} from '@/src/widgets/Settings';
import {useAuth} from '@/store/useAuth';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {saveReturnUrl} from '@/utils/returnUrl';

import {loginAsGuest} from './api';
import * as style from './GuestAuth.css';

type Inputs = {displayName: string};

export const GuestAuth = () => {
	const {
		register,
		handleSubmit,
		formState: {errors},
	} = useForm<Inputs>({mode: 'onChange', defaultValues: {displayName: ''}});

	const {setUserData} = useAuth();
	const location = useLocation();
	const navigate = useNavigate();

	const [error, setError] = useState(false);
	const [isPending, setPending] = useState(false);

	const onSubmit: SubmitHandler<Inputs> = async ({displayName}) => {
		if (isPending) return;

		setError(false);
		setPending(true);

		try {
			const guest = await loginAsGuest({displayName: displayName.trim()});
			setUserData(guest);
		} catch (_e) {
			setError(true);
		} finally {
			setPending(false);
		}
	};

	const handleLogin = () => {
		saveReturnUrl(location.pathname, location.search);
		navigate(ROUTES.LOGIN);
	};

	return (
		<div className={style.guestAuth}>
			<div className={style.header}>
				<h1 className={style.title}>Вход на доску</h1>
				<Settings />
			</div>

			<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
				<Input
					id="guest-name"
					label="Ваше имя"
					autoComplete="nickname"
					maxLength={50}
					error={!!errors.displayName}
					errorText={errors.displayName?.message}
					{...register('displayName', {
						onChange: () => setError(false),
						validate: (value) => value.trim().length > 0 || 'Введите имя',
					})}
				/>

				{error && <div className={style.errorMessage}>Не удалось войти</div>}

				<Button type="submit" disabled={isPending} fullWidth>
					{isPending ? 'Подождите…' : 'Войти как гость'}
				</Button>
				<Button
					type="button"
					variant="outline"
					disabled={isPending}
					fullWidth
					onClick={handleLogin}
				>
					Войти
				</Button>
			</form>
		</div>
	);
};
