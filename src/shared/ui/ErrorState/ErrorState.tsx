import axios from 'axios';

import {Button} from '@/ui/Button';

import * as styles from './ErrorState.css';

type ErrorStateProps = {error: unknown; onRetry?: () => void};

export const ErrorState = ({error, onRetry}: ErrorStateProps) => {
	let errorMessage = 'Произошла непредвиденная ошибка';

	if (axios.isAxiosError(error)) {
		const status = error.response?.status;
		if (status === 404) errorMessage = 'Обсуждение не найдено';
		else if (status === 403) errorMessage = 'У вас нет доступа к этому обсуждению';
		else if (status !== undefined && status >= 500)
			errorMessage = 'Ошибка на стороне сервера. Попробуйте позже';
		else errorMessage = error.response?.data?.message || `Ошибка запроса: ${status}`;
	}

	return (
		<div className={styles.errorState} role="alert">
			<span>{errorMessage}</span>
			{onRetry && (
				<Button variant="outline" onClick={onRetry}>
					Повторить
				</Button>
			)}
		</div>
	);
};
