import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {RenderOptions, render} from '@testing-library/react';
import {BrowserRouter} from 'react-router-dom';

const createTestQueryClient = () => new QueryClient({defaultOptions: {queries: {retry: false}}});

const AllTheProviders = ({children}: {children: React.ReactNode}) => (
	<QueryClientProvider client={createTestQueryClient()}>
		<BrowserRouter>{children}</BrowserRouter>
	</QueryClientProvider>
);

const customRender = (ui: React.ReactElement, options?: Omit<RenderOptions, 'wrapper'>) =>
	render(ui, {wrapper: AllTheProviders, ...options});

export * from '@testing-library/react';

export {customRender as render};
