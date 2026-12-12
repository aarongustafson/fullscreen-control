import { expect, test } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

test('native controls keep literal labels and ignore an old rejection after reconnect', async ({
	page,
}) => {
	await page.route('**/fullscreen-lifecycle', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html lang="en"><title>Fullscreen lifecycle</title>
<fullscreen-control target="self" button-text="View {name}" aria-label="$&amp; $$ &lt;img&gt;"
 error-message="Try native controls."><p>Authored content.</p></fullscreen-control>
<script type="module" src="/define.js"></script></html>`,
		}),
	);
	await page.goto('/fullscreen-lifecycle');
	const host = page.locator('fullscreen-control');
	const button = host.locator(':scope > button');
	await expect(button).toHaveAccessibleName('View $& $$ <img>');
	await host.evaluate((host) => {
		window.failures = [];
		host.addEventListener('fullscreen-control:error', ({ detail }) => {
			window.failures.push({
				action: detail.action,
				message: host.querySelector('[role="status"]').textContent,
				targetMatches: detail.target === host,
			});
		});
		host.requestFullscreen = () =>
			new Promise((resolve, reject) => {
				window.rejectOldEntry = reject;
			});
		host.enterFullscreen();
		host.remove();
		document.body.appendChild(host);
	});
	await expect(button).toBeVisible();
	const originalButton = await button.elementHandle();
	await page.evaluate(() => window.rejectOldEntry(new Error('Old failure')));
	await expect(host.getByRole('status')).toBeEmpty();
	expect(await page.evaluate(() => window.failures)).toEqual([]);
	await host.evaluate((host) => {
		host.requestFullscreen = () => Promise.reject(new Error('New failure'));
	});
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(host.getByRole('status')).toHaveText('Try native controls.');
	await expect(button).toBeFocused();
	expect(await page.evaluate(() => window.failures)).toEqual([
		{
			action: 'enter',
			message: 'Try native controls.',
			targetMatches: true,
		},
	]);
	expect(
		await button.evaluate(
			(node, original) => node === original,
			originalButton,
		),
	).toBe(true);
});

for (const delayed of [false, true]) {
	test(`demo tabs preserve the fullscreen wrapper, generated controls and focus${delayed ? ' after delayed loading' : ''}`, async ({
		page,
	}) => {
		await serveDemo(page, { tabs: true });
		let release;
		const loading = new Promise((resolve) => (release = resolve));
		if (delayed) {
			await page.route(
				'https://cdn.jsdelivr.net/npm/@aarongustafson/tabbed-interface@3.2.0/define.js',
				async (route) => {
					await loading;
					await route.fallback();
				},
			);
		}
		await page.goto('http://code-demo.test/demo/index.html', {
			waitUntil: 'domcontentloaded',
		});
		const control = page.locator('#code-demo');
		const tabs = page.locator('tabbed-interface[data-demo-tabs]').filter({
			has: control,
		});
		const toggle = page.locator('#demo-tabs-controls button');
		const button = control.locator(':scope > button');
		await expect(button).toHaveCount(1);
		if (!delayed) {
			await expect(toggle).toHaveAttribute('aria-pressed', 'true');
			await tabs
				.getByRole('tab', { name: 'Live example', exact: true })
				.click();
		}
		await expect(button).toBeVisible();
		await button.focus();
		const originalButton = await button.elementHandle();
		const originalCode = await control.locator('code').elementHandle();
		release();
		await expect(toggle).toHaveAttribute('aria-pressed', 'true');
		await expect(button).toBeFocused();
		for (const on of [false, true, false, true]) {
			await toggle.click();
			await expect(toggle).toHaveAttribute('aria-pressed', String(on));
			await expect(button).toBeVisible();
			expect(
				await control.evaluate(
					(node, originals) =>
						node.querySelector(':scope > button') ===
							originals.button &&
						node.querySelector('code') === originals.code,
					{ button: originalButton, code: originalCode },
				),
			).toBe(true);
		}
	});
}
