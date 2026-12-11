import {useCallback, useEffect, useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {Navigate} from 'react-router-dom';

import api from '@/src/api/axios';
import {AuthLayout} from '@/src/widgets/AuthLayout';
import {useAuth} from '@/store/useAuth';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {PasswordInput} from '@/ui/PasswordInput';
import {TextLink} from '@/ui/TextLink/TextLink';

import {TelegramLoginButton, TelegramUser} from './components/TelegramLoginButton';
import * as style from './LoginPage.css';

type Inputs = {username: string; password: string};

export const LoginPage = () => {
	const {
		register,
		handleSubmit,
		formState: {errors},
	} = useForm<Inputs>({mode: 'onChange', defaultValues: {username: '', password: ''}});

	const {isAuth, setUserData} = useAuth();

	const [error, setError] = useState(false);
	const [isPending, setPending] = useState(false);

	const returnUrl = sessionStorage.getItem('returnUrl') || '/';

	const onSubmit: SubmitHandler<Inputs> = async (data) => {
		setError(false);
		setPending(true);

		try {
			const response = await api.post('/api/auth/login', data, {withCredentials: true});
			sessionStorage.removeItem('returnUrl');
			setUserData(response.data);
		} catch (_e) {
			setError(true);
		} finally {
			setPending(false);
		}
	};

	const handleTelegramAuth = useCallback(
		async (tgUser: TelegramUser) => {
			setError(false);
			setPending(true);

			try {
				const response = await api.post('/api/auth/telegram', tgUser, {withCredentials: true});
				sessionStorage.removeItem('returnUrl');
				setUserData(response.data);
			} catch (_e) {
				setError(true);
			} finally {
				setPending(false);
			}
		},
		[setUserData],
	);

	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const id = params.get('id');
		const authDate = params.get('auth_date');
		const hash = params.get('hash');
		if (!id || !authDate || !hash) return;

		const tgUser: TelegramUser = {
			id: Number(id),
			first_name: params.get('first_name') ?? '',
			last_name: params.get('last_name') ?? undefined,
			username: params.get('username') ?? undefined,
			photo_url: params.get('photo_url') ?? undefined,
			auth_date: Number(authDate),
			hash,
		};

		window.history.replaceState(null, '', window.location.pathname);
		handleTelegramAuth(tgUser);
	}, [handleTelegramAuth]);

	return (
		<AuthLayout>
			{isAuth && <Navigate to={returnUrl} replace />}

			<h1 className={style.title}>Вход</h1>

			<form className={style.form} noValidate onSubmit={handleSubmit(onSubmit)}>
				<Input
					id="login"
					label="Логин"
					autoComplete="username"
					required
					error={!!errors.username}
					errorText={errors.username?.message}
					{...register('username', {required: 'Введите логин'})}
				/>
				<PasswordInput
					id="password"
					label="Пароль"
					autoComplete="current-password"
					required
					error={!!errors.password}
					errorText={errors.password?.message}
					{...register('password', {required: 'Введите пароль'})}
				/>

				{error && <div className={style.errorMessage}>Не удалось войти</div>}

				<Button type="submit" disabled={isPending} fullWidth>
					{isPending ? 'Подождите…' : 'Войти'}
				</Button>
			</form>

			<div style={{marginTop: '16px', display: 'flex', justifyContent: 'center'}}>
				<TelegramLoginButton botName={import.meta.env.VITE_TELEGRAM_BOT_NAME} cornerRadius={8} />
			</div>

			<div className={style.footer}>
				Нет аккаунта? <TextLink to={'/register'}>Зарегистрируйтесь</TextLink>
			</div>
		</AuthLayout>
	);
};
