import {useCallback, useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {Navigate} from 'react-router-dom';

import api from '@/src/api/axios';
import {AuthLayout} from '@/src/widgets/AuthLayout';
import {useAuth} from '@/store/useAuth';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {PasswordInput} from '@/ui/PasswordInput';
import {TextLink} from '@/ui/TextLink/TextLink';

import {TelegramLoginButton} from './components/TelegramLoginButton';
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
		async (idToken: string) => {
			setError(false);
			setPending(true);

			try {
				const response = await api.post(
					'/api/auth/telegram',
					{id_token: idToken},
					{withCredentials: true},
				);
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
				<TelegramLoginButton
					clientId={import.meta.env.VITE_TELEGRAM_CLIENT_ID}
					onAuth={handleTelegramAuth}
					disabled={isPending}
				/>
			</div>

			<div className={style.footer}>
				Нет аккаунта? <TextLink to={'/register'}>Зарегистрируйтесь</TextLink>
			</div>
		</AuthLayout>
	);
};
