import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('publishes the full walkthrough with native fallbacks, local assets, language scopes and optional composition', () => {
	const catalog = JSON.parse(readFileSync('examples/catalog.json', 'utf8'));
	expect(catalog.examples.map(({ id }) => id)).toEqual([
		'native-video',
		'embedded-presentation',
		'wrapper-content',
		'button-vocabulary',
		'japanese-video',
		'japanese-wrapper',
		'media-name-labels',
		'microlighter-example',
		'fullscreen-events',
		'icon-button',
		'custom-colors',
		'class-import',
		'automatic-registration',
	]);
	expect(
		catalog.examples.filter(({ storybook }) => storybook !== false),
	).toHaveLength(11);
	for (const example of catalog.examples) {
		const template = document.createElement('template');
		template.innerHTML = example.html;
		const host = template.content.querySelector('fullscreen-control');
		expect(host, example.id).not.toBeNull();
		expect(
			example.sources.map(({ code }) => code).join('\n'),
			example.id,
		).toContain('</fullscreen-control>');
		for (const video of host.querySelectorAll('video')) {
			expect(video.hasAttribute('controls'), example.id).toBe(true);
			expect(video.getAttribute('aria-label'), example.id).toBeTruthy();
			expect(video.getAttribute('src'), example.id).toBe(
				'../examples/assets/sample.mp4',
			);
			expect(video.autoplay, example.id).toBe(false);
		}
		if (host.getAttribute('target') === 'self')
			expect(host.getAttribute('aria-label'), example.id).toBeTruthy();
		for (const link of example.description.matchAll(/href="([^"]+)"/g))
			expect(link[1]).toMatch(/^https:\/\//);
	}
	const find = (id) => catalog.examples.find((example) => example.id === id);
	expect(find('native-video').html).toContain(
		'href="../examples/assets/sample.mp4"',
	);
	expect(find('embedded-presentation').html).toContain(
		'src="../examples/assets/frame.html"',
	);
	expect(find('embedded-presentation').html).toContain(
		'title="Product presentation"',
	);
	expect(find('wrapper-content').html).toContain('error-message=');
	for (const id of ['japanese-video', 'japanese-wrapper']) {
		expect(find(id).lang).toBe('ja');
		expect(find(id).html).not.toContain('lang="ja"');
		for (const { code } of find(id).sources)
			expect(code).not.toContain('lang="ja"');
	}
	const translated = document.createElement('template');
	translated.innerHTML = find('japanese-wrapper').html;
	const englishLink = translated.content.querySelector('a');
	expect(englishLink.lang).toBe('en');
	expect(englishLink.textContent.trim()).toBe(
		'Read the full presentation (English)',
	);
	expect(find('japanese-wrapper').html).toContain('exit-text=');
	expect(find('japanese-wrapper').html).toContain('error-message=');
	expect(find('microlighter-example').live.behavior.file).toBe(
		'behaviors/microlighter.js',
	);
	expect(find('fullscreen-events').live.behavior.file).toBe(
		'behaviors/events.js',
	);
	expect(
		find('fullscreen-events')
			.sources.filter(({ language }) => language === 'html')
			.map(({ code }) => code)
			.join('\n'),
	).toContain('id="event-log-content"');
	expect(find('fullscreen-events').html).not.toContain('role="log"');
	expect(find('fullscreen-events').html).not.toContain('aria-live');
	for (const asset of catalog.assets)
		expect(readFileSync(asset.output)).toEqual(
			readFileSync(`examples/${asset.file}`),
		);
	const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
	expect(pkg.exports['./examples/catalog.json']).toBe(
		'./examples/catalog.json',
	);
	for (const path of [
		'examples/catalog.json',
		'examples/assets/sample.mp4',
		'examples/assets/frame.html',
		'examples/behaviors/events.js',
		'examples/behaviors/microlighter.js',
	])
		expect(pkg.files).toContain(path);
});
