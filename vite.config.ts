import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  // Demo build for GitHub Pages
  if (mode === 'demo') {
    return {
      plugins: [react()],
      base: '/react-translate-components/',
      build: {
        outDir: 'demo-dist',
      },
      worker: {
        format: 'es',
      },
    };
  }

  // Library build
  return {
    plugins: [
      react(),
      dts({
        include: ['src'],
        exclude: ['src/demo'],
      }),
    ],
    build: {
      lib: {
        entry: resolve(__dirname, 'src/index.ts'),
        name: 'ReactTranslateComponents',
        formats: ['es', 'cjs'],
        fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
      },
      rollupOptions: {
        external: ['react', 'react-dom', 'react/jsx-runtime'],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'ReactDOM',
            'react/jsx-runtime': 'jsxRuntime',
          },
        },
      },
      sourcemap: true,
    },
    worker: {
      format: 'es',
    },
  };
});
