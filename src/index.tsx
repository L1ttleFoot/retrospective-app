import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

import {App} from './app/App';
import {useTheme} from './store/useTheme';
import {themes} from './theme.css';

document.body.classList.add(themes[useTheme.getState().currentTheme]);

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
	<React.StrictMode>
		<App />
	</React.StrictMode>,
);
