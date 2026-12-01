import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';

const basePath = (process.env.BASE_PATH || '').replace(/^\//, '');
// Lets integration tests run a second build without overwriting the default one.
const kitOutDir = process.env.KIT_OUT_DIR;

export default defineConfig({
    plugins: [
        sveltekit({
            // Consult https://kit.svelte.dev/docs/integrations#preprocessors
            // for more information about preprocessors
            preprocess: vitePreprocess(),
            paths: {
                relative: false,
                // base_path must exist since path must be relative and not have a trailing slash.
                base: basePath ? `/${basePath}` : '',
            },
            // adapter-auto only supports some environments, see https://kit.svelte.dev/docs/adapter-auto for a list.
            // If your environment is not supported or you settled on a specific environment, switch out the adapter.
            // See https://kit.svelte.dev/docs/adapters for more information about adapters.
            adapter: adapter(kitOutDir ? { out: `${kitOutDir}/build` } : undefined),

            // poll every minute checking for new version, fixes buggy navigation see: https://kit.svelte.dev/docs/configuration#version
            version: { pollInterval: 60000 },
            csrf: { trustedOrigins: ['https://science-dev.data.nasa.gov', 'https://science.data.nasa.gov'] },
            outDir: kitOutDir,
        }),
        tailwindcss(),
    ],
    ssr: {
        // Pino's worker transport must run as native Node modules, not bundled ESM.
        external: ['pino'],
    },
    build: {
        rollupOptions: {
            output: {
                entryFileNames: '[name][hash].js',
            },
        },
    },
    test: { include: ['src/**/*.{test,spec}.{js,ts}'] },
});
