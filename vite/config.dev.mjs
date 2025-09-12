import { defineConfig } from 'vite';
import fs from 'fs';

export default defineConfig({
    base: './',
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    phaser: ['phaser']
                }
            }
        },
    },
    server: {
		https: {
		  key: fs.readFileSync('./localhost-key.pem'),
		  cert: fs.readFileSync('./localhost.pem'),
		},
		port: 8080
    }
});
