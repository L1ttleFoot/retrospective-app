import {AxiosError} from 'axios';
import {useState} from 'react';
import {SubmitHandler, useForm} from 'react-hook-form';
import {useNavigate} from 'react-router-dom';

import api from '@/src/api/axios';
import {Button} from '@/ui/Button';
import {Input} from '@/ui/Input';
import {TextLink} from '@/ui/TextLink/TextLink';

import * as style from './RegisterPage.css';

type RegisterInputs = {username: string; password: string; confirmPassword: string};

export const RegisterPage = () => {
	const {
		register,
		handleSubmit,
		formState: {errors, isValid},
		watch,
	} = useForm<RegisterInputs>({
		mode: 'onChange',
		defaultValues: {username: '', password: '', confirmPassword: ''},
	});

	const navigate = useNavigate();

	const [error, setError] = useState<{error: string | undefined}>({error: undefined});

	const errorsMessages = Object.values(errors);

	const onSubmit: SubmitHandler<RegisterInputs> = async ({username, password}) => {
		try {
			await api.post('/api/auth/register', {username, password});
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
		}
	};

	return (
		<div className={style.wrapper}>
			<div className={style.formWrapper}>
				<form className={style.form} onSubmit={handleSubmit(onSubmit)}>
					<Input
						id="login"
						required
						placeholder={'Логин'}
						error={!!errors.username}
						{...register('username', {required: true})}
					/>
					<Input
						id="password"
						required
						placeholder={'Пароль'}
						error={!!errors.password}
						type="password"
						{...register('password', {required: true})}
					/>
					<Input
						{...register('confirmPassword', {
							required: true,
							validate: (value) => value === watch('password') || 'Пароли не совпадают',
						})}
						error={!!errors.confirmPassword}
						required
						placeholder={'Повторите пароль'}
						type="password"
					/>

					{error && <div className={style.errorMessage}>{error.error}</div>}
					{!!errorsMessages.length &&
						errorsMessages.map((error) => (
							<div className={style.errorMessage} key={error.message}>
								{error.message}
							</div>
						))}
					<Button type="submit" disabled={!isValid}>
						Создать аккаунт
					</Button>
				</form>

				<div className={style.footer}>
					Уже есть аккаунт? <TextLink to={'/login'}>Войти</TextLink>
				</div>
			</div>
		</div>
	);
};
