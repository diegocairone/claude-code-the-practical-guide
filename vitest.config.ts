import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const alias = { '@': path.resolve(__dirname, '.') };

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    projects: [
      {
        test: {
          name: 'node',
          include: ['tests/lib/**/*.test.ts', 'tests/api/**/*.test.ts'],
          environment: 'node',
        },
        resolve: { alias },
      },
      {
        plugins: [react()],
        test: {
          name: 'jsdom',
          include: ['tests/components/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['./tests/setup.ts'],
        },
        resolve: { alias },
      },
    ],
  },
});
