import { defineConfig } from '@playwright/test';

// TODO: this is a somewhat temporary solution to load environment variables
// for the tests. We will want to have different test targets such as
// unit, integration, and e2e tests, and we may want to have different env vars
// for each of those. For now, we just have a single .env.test file that is
// used for all tests. We will need to revisit this and come up with a more robust solution as we
// add more tests and test targets.
process.loadEnvFile('.env.test');

const outputMode = Number(process.env.DEBUG) ? 'pipe' : 'ignore';
const output = {
    stdout: outputMode,
    stderr: outputMode,
} as const;

export default defineConfig({
    globalSetup: './tests/integration/globalSetup.ts',
    webServer: [
        {
            command: 'npm run build  && npm run preview',
            port: 4173,
            ...output,
        },
        {
            command: 'npm run build  && PORT=4174 node .svelte-kit-base-path/build',
            port: 4174,
            env: {
                BASE_PATH: '/across/app',
                KIT_OUT_DIR: '.svelte-kit-base-path',
            },
            ...output,
        },
    ],
    testDir: 'tests',
    testMatch: /(.+\.)?(test|spec)\.[jt]s/,
    fullyParallel: true,
    // Fail the build on CI if you accidentally left test.only in the source code.
    forbidOnly: !!process.env.CI,
    projects: [
        {
            name: 'root',
            testIgnore: '**/integration/base-path/**',
            use: { baseURL: 'http://localhost:4173' },
        },
        {
            name: 'base-path',
            testMatch: '**/integration/base-path/**',
            use: { baseURL: 'http://localhost:4174' },
        },
    ],
});
