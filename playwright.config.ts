import { defineConfig, devices } from '@playwright/test';

const PORT = 3417;

// Browser smoke test (npm run smoke). WebGL runs on SwiftShader, so it works headless on CI too.
export default defineConfig({
    testDir: 'e2e',
    timeout: 120_000, // a passing match test takes up to ~45 s on a CI runner
    retries: process.env.CI ? 1 : 0,
    workers: 1, // software WebGL is CPU-heavy: one match at a time keeps the tick rate meaningful
    reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
    use: {
        baseURL: `http://localhost:${PORT}`,
        viewport: { width: 1512, height: 700 },
        trace: 'retain-on-failure',
        launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1512, height: 700 } } }],
    webServer: {
        command: `npx vite --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
    },
});
