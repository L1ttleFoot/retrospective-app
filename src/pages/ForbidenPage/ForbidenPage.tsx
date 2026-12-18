import {TextLink} from '@/ui/TextLink/TextLink';

import * as styles from './ForbidenPage.css';

export const ForbidenPage = () => {
	return (
		<div className={styles.forbidenPage}>
			<h1>403 - Forbidden</h1>
			<p>У вас нет доступа к этой странице.</p>
			<TextLink to={'/'}>На основную страницу</TextLink>
		</div>
	);
};
