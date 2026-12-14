import {QueryClientProvider} from '@tanstack/react-query';
import {MotionConfig} from 'motion/react';
import {useEffect} from 'react';
import {BrowserRouter} from 'react-router-dom';

import ErrorBoundary from '@/src/shared/ErrorBoundary/ErrorBoundary';
import {useTheme} from '@/store/useTheme';
import {AuthInit} from '@/ui/AuthInit';
import {ToastsContainer} from '@/ui/Toast';

import {themes} from '../theme.css';
import {queryClient} from './queryClient';
import {Router} from './Router';
import '@/src/GlobalStyles.css';

export function App() {
	const {currentTheme} = useTheme();

	const activeThemeClass = themes[currentTheme] || themes.light;

	useEffect(() => {
		document.body.classList.remove(themes.light, themes.dark);
		document.body.classList.add(activeThemeClass);
	}, [activeThemeClass]);

	return (
		<MotionConfig reducedMotion="user">
			<QueryClientProvider client={queryClient}>
				<ToastsContainer />
				<ErrorBoundary>
					<BrowserRouter>
						<AuthInit>
							<Router />
						</AuthInit>
					</BrowserRouter>
				</ErrorBoundary>
			</QueryClientProvider>
		</MotionConfig>
	);
}
