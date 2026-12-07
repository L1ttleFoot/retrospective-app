import path from 'path';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { configDefaults, defineConfig } from 'vitest/config';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';

export default defineConfig({
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/setupTests.ts',
        exclude: [...configDefaults.exclude, 'tests/**'],
    },
    plugins: [
        vanillaExtractPlugin(),
        babel({
            presets: [reactCompilerPreset()],
            plugins: [
                ['babel-plugin-styled-components', { displayName: true, fileName: false }],
            ],
        }),
        react(),
        svgr(),
    ],
    server: {
        open: true,
        port: 3000,
        host: true,
        watch: {
            usePolling: true,
        },
        allowedHosts: ['raspberry-pi.local', 'localhost', '127.0.0.1'],
        hmr: {
            clientPort: 3000,
        },
        proxy: {
            '/api': {
                target: 'http://go-app:8080',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    build: { outDir: path.resolve(import.meta.dirname, './build'), emptyOutDir: true },
    resolve: {
        alias: {
            '@/store': path.resolve(import.meta.dirname, './src/store'),
            '@/utils': path.resolve(import.meta.dirname, './src/shared/utils'),
            '@/hooks': path.resolve(import.meta.dirname, './src/shared/hooks'),
            '@/consts': path.resolve(import.meta.dirname, './src/shared/consts'),
            '@/ui': path.resolve(import.meta.dirname, './src/shared/ui'),
            '@/assets': path.resolve(import.meta.dirname, './src/assets'),
            '@/src': path.resolve(import.meta.dirname, './src'),
        },
    },
});
