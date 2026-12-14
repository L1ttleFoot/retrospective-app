import {AxiosError} from 'axios';
import {useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {useNavigate} from 'react-router-dom';

import api from '@/src/api/axios';
import {AuthLayout} from '@/src/widgets/AuthLayout';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {PasswordInput} from '@/ui/PasswordInput';
import {TextLink} from '@/ui/TextLink/TextLink';

import * as style from './RegisterPage.css';

type RegisterInputs = {
	username: string;
	displayName: string;
	password: string;
	confirmPassword: string;
};

export const RegisterPage = () => {
	const {
		register,
		handleSubmit,
		formState: {errors},
		watch,
	} = useForm<RegisterInputs>({
		mode: 'onChange',
		defaultValues: {username: '', displayName: '', password: '', confirmPassword: ''},
	});

	const navigate = useNavigate();

	const [error, setError] = useState<{error: string | undefined}>({error: undefined});
	const [isPending, setPending] = useState(false);

	const onSubmit: SubmitHandler<RegisterInputs> = async ({username, displayName, password}) => {
		setPending(true);

		try {
			await api.post('/api/auth/register', {username, password, displayName: displayName.trim()});
			navigate('/login');
		} catch (e) {
			if ((e as AxiosError).response?.data) {
				setError(
					((e as AxiosError).response?.data as {error: string | undefined}) || {
						error: 'Произошла ошибка',
					},
				);
			} else {
				setError({error: 'Произошла неизвестная ошибка'});
			}
		} finally {
			setPending(false);
		}
	};

	return (
		<AuthLayout>
			<h1 className={style.title}>Регистрация</h1>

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
				<Input
					id="displayName"
					label="Отображаемое имя"
					autoComplete="nickname"
					maxLength={50}
					{...register('displayName')}
				/>
				<PasswordInput
					id="password"
					label="Пароль"
					autoComplete="new-password"
					required
					error={!!errors.password}
					errorText={errors.password?.message}
					{...register('password', {required: 'Введите пароль'})}
				/>
				<PasswordInput
					id="confirmPassword"
					label="Повторите пароль"
					autoComplete="new-password"
					required
					error={!!errors.confirmPassword}
					errorText={errors.confirmPassword?.message}
					{...register('confirmPassword', {
						required: 'Повторите пароль',
						validate: (value) => value === watch('password') || 'Пароли не совпадают',
					})}
				/>

				{error.error && <div className={style.errorMessage}>{error.error}</div>}

				<Button type="submit" disabled={isPending} fullWidth>
					{isPending ? 'Подождите…' : 'Создать аккаунт'}
				</Button>
			</form>

			<div className={style.footer}>
				Уже есть аккаунт? <TextLink to={'/login'}>Войти</TextLink>
			</div>
		</AuthLayout>
	);
};
