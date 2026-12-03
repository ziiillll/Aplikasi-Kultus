import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Situs statis: sumber di client/, hasil build ke dist/
export default defineConfig({ root: 'client', plugins: [react()], build: { outDir: '../dist', emptyOutDir: true } });
