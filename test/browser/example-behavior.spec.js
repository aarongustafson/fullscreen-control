import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

const live = await readFile(
	new URL('../../examples/microlighter-example/live.html', import.meta.url),
	'utf8',
);
const cdn = 'https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/';

for (const registered of [false, true]) {
	test(`inline grammar failure retains feedback and fullscreen with registration ${registered}`, async ({
		page,
	}) => {
		await serveDemo(page, {
			transformHtml: () => `<!doctype html>
				<html lang="en"><head><meta charset="utf-8"></head><body>
				<main>${live}</main>
				<script type="module">
					import '/define.js';
					import { mount } from '/examples/behaviors/microlighter.js';
					${registered ? `await import('${cdn}micro-lighter-element.min.js');` : ''}
					mount(document.querySelector('main'));
				</script></body></html>`,
		});
		let grammarRequests = 0;
		await page.route(`${cdn}grammars/javascript.js`, (route) => {
			grammarRequests += 1;
			return route.abort();
		});
		await page.goto('http://code-demo.test/examples/assets/frame.html');
		await expect(page.locator('[data-composition-status]')).toBeVisible();
		expect(grammarRequests).toBeGreaterThan(0);
		await expect(page.locator('micro-lighter pre code')).toContainText(
			'function greet(name)',
		);
		await expect
			.poll(() =>
				page.evaluate(() =>
					Boolean(
						document.querySelector('link[rel="stylesheet"]')?.sheet,
					),
				),
			)
			.toBe(true);
		if (registered)
			await expect(
				page
					.locator('micro-lighter')
					.getByRole('button', { name: 'Copy' }),
			).toBeVisible();
		const control = page.locator('#code-demo > button');
		await control.focus();
		await control.press('Space');
		await expect
			.poll(() => page.evaluate(() => document.fullscreenElement?.id))
			.toBe('code-demo');
		await control.press('Space');
		await expect
			.poll(() => page.evaluate(() => document.fullscreenElement))
			.toBeNull();
		await expect(control).toBeFocused();
	});
}
