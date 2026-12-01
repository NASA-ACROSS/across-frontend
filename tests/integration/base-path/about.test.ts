import { test, expect } from '@playwright/test';
// import { BASE_PATH } from '../constants';

const BASE_PATH = '/across/app';

const sections = [
    { label: 'About', href: '/about' },
    { label: 'Data Models', href: '/about/data-models' },
    { label: 'Data Ingestion', href: '/about/data-ingestion' },
    { label: 'Tools & Code', href: '/about/tools' },
    { label: 'Code of Conduct', href: '/about/code-of-conduct' },
    { label: 'Contributing', href: '/about/contributing' },
];

const subsections = [
    { href: '/about/data-models', label: 'Observatories', hash: '#observatories' },
    { href: '/about/data-models', label: 'Schedules', hash: '#schedules' },
    { href: '/about/data-models', label: 'Units & Conventions', hash: '#units' },
    { href: '/about/tools', label: 'Visibility Calculator', hash: '#visibility-calculator' },
    { href: '/about/tools', label: 'Query Portals', hash: '#query-portals' },
    { href: '/about/tools', label: 'Python Libraries', hash: '#python-libraries' },
];

test.describe(`About sidebar served under ${BASE_PATH}`, () => {
    for (const { label, href } of sections) {
        test(`section link "${label}" includes the base path and navigates`, async ({ page }) => {
            const response = await page.goto(`${BASE_PATH}/about`);
            expect(response?.status()).toBe(200);

            const link = page.getByTestId('about-sidebar').getByRole('link', { name: label, exact: true });
            await expect(link).toHaveAttribute('href', `${BASE_PATH}${href}`);

            await link.click();
            await expect(page).toHaveURL((url) => url.pathname === `${BASE_PATH}${href}`);
            await expect(link).toHaveClass(/active/);
        });
    }

    for (const { href, label, hash } of subsections) {
        test(`hash link "${label}" includes the base path and scrolls to ${hash}`, async ({ page }) => {
            await page.goto(`${BASE_PATH}${href}`);

            const link = page.getByTestId('about-sidebar').getByRole('link', { name: label, exact: true });
            await expect(link).toHaveAttribute('href', `${BASE_PATH}${href}${hash}`);

            await link.click();
            await expect(page).toHaveURL((url) => url.pathname === `${BASE_PATH}${href}` && url.hash === hash);
            await expect(page.locator(hash)).toBeInViewport();
        });
    }
});
