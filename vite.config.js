import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        animalSafari: resolve(__dirname, 'games/animal-safari/animal-safari.html'),
        turtleQuest: resolve(__dirname, 'games/turtle-quest/turtle-math.html'),
      },
    },
  },
  server: {
    watch: {
      ignored: [
        '**/android/**',
        '**/dist/**',
        '**/node_modules/**'
      ]
    }
  }
});
