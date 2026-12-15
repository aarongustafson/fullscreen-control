import { readFile } from 'node:fs/promises';
import { it, expect } from 'vitest';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

it.each([
	['title', 'HTMLElement'],
	['aria-label', 'ARIAMixin'],
])(
	'documents native %s as a self-mode token source from %s',
	async (name, nativeInterface) => {
		const manifest = JSON.parse(await read('../custom-elements.json'));
		const component = manifest.modules.find(
			(entry) => entry.path === 'fullscreen-control.js',
		).declarations[0];
		const attribute = component.attributes.find(
			(entry) => entry.name === name,
		);
		expect(attribute).toMatchObject({
			name,
			type: { text: 'string' },
			inheritedFrom: { name: nativeInterface, package: 'global:' },
		});
		expect(attribute).not.toHaveProperty('fieldName');
		expect(component.members.some((entry) => entry.name === name)).toBe(
			false,
		);
		for (const detail of [
			'target=self',
			'host',
			'first truthy aria-label, then title, otherwise an empty string',
			'Empty strings fall through',
			'whitespace is not trimmed',
			'literal text',
			'not HTML',
			'aria-labelledby',
			'ancestor',
			'media mode',
			'descendant',
			'queue',
		]) {
			expect(attribute.description).toContain(detail);
		}
	},
);

it('trims block-edge margins inside demo sections', async () => {
	expect(await read('../demo/demo-shell.css')).toMatch(
		/\.demo-section(?:,\s*\.api-reference)?\s*\{[^}]*\bmargin-trim:\s*block;/,
	);
});

it('documents literal name substitution and existing null event payloads', async () => {
	const readme = await read('../README.md');
	expect(readme).toContain('literal text');
	expect(readme).toContain('$&');
	const events = readme
		.split('\n')
		.filter((line) => /^\| `fullscreen-control:(enter|exit)`/.test(line));
	expect(events).toHaveLength(2);
	for (const event of events) expect(event).toMatch(/\|\s*`null`\s*\|/);
	const manifest = JSON.parse(await read('../custom-elements.json'));
	const component = manifest.modules.find(
		(entry) => entry.path === 'fullscreen-control.js',
	).declarations[0];
	expect(
		component.attributes.find((entry) => entry.name === 'button-text')
			.description,
	).toContain('literal text');
	for (const event of component.events.filter(
		(event) => event.name !== 'fullscreen-control:error',
	))
		expect(event.description).toContain('detail is null');
});

it('authors permanent Code-first tabs on every full demo page', async () => {
	for (const name of ['index', 'esm', 'unpkg']) {
		const html = await read(`../demo/${name}.html`);
		const template = globalThis.document.createElement('template');
		template.innerHTML = html;
		const document = template.content;
		expect(html).toContain('id="demo-tabs-controls"');
		for (const pair of document.querySelectorAll('.code-demo-pair')) {
			const host = pair.querySelector(
				':scope > tabbed-interface[data-demo-tabs]',
			);
			expect(host).not.toBeNull();
			expect(host.getAttribute('presentation')).toBe('linear');
			expect(
				[...host.querySelectorAll(':scope > [data-demo-tab]')].map(
					(heading) => heading.dataset.demoTab,
				),
			).toEqual(['code', 'live']);
			expect(host.querySelector(':scope > .demo')).not.toBeNull();
		}
	}
});

it('describes the real light-DOM API and guarded registration', async () => {
	const manifest = JSON.parse(await read('../custom-elements.json'));
	expect(manifest).not.toHaveProperty('readme');
	const component = manifest.modules.find(
		(entry) => entry.path === 'fullscreen-control.js',
	).declarations[0];
	expect(component.slots || []).toEqual([]);
	expect(manifest.modules.map((entry) => entry.path)).toEqual([
		'fullscreen-control.js',
		'index.js',
		'define.js',
	]);
	expect(component.cssProperties.map((entry) => entry.name)).toEqual([
		'--fullscreen-control-button-inset-block-start',
		'--fullscreen-control-button-inset-inline-end',
	]);
	for (const [attribute, property] of [
		['button-text', 'buttonText'],
		['button-label', 'buttonLabel'],
		['target', 'target'],
		['exit-text', 'exitText'],
		['exit-label', 'exitLabel'],
		['error-text', 'errorText'],
		['error-message', 'errorMessage'],
	]) {
		expect(
			component.attributes.find((entry) => entry.name === attribute)
				.fieldName,
		).toBe(property);
		expect(
			component.members.find((entry) => entry.name === property).reflects,
		).toBe(true);
	}
	const definition = manifest.modules.find(
		(entry) => entry.path === 'define.js',
	);
	expect(definition.declarations[0].description).toContain(
		'NotSupportedError',
	);
	expect(definition.exports.map((entry) => entry.name)).toContain(
		'defineFullscreenControl',
	);
	expect(
		manifest.modules.find((entry) => entry.path === 'index.js').description,
	).toContain('Class-only');
});

it('provides paired code/live layouts and native fallback media on every import page', async () => {
	for (const name of ['index', 'esm', 'unpkg']) {
		const html = await read(`../demo/${name}.html`);
		expect(html).toContain('class="code-demo-pair"');
		expect(html).toContain('class="demo"');
		expect(html).toContain('controls');
		const links = [...html.matchAll(/href="([^"]*README\.md)"/g)].map(
			(match) => match[1],
		);
		expect(links).toHaveLength(name === 'index' ? 2 : 1);
		for (const link of links)
			expect(link).toBe(
				'https://github.com/aarongustafson/fullscreen-control/blob/main/README.md',
			);
		expect(html).toContain('<footer>');
		expect(html).toMatch(/<noscript[\s>]/);
	}
});
