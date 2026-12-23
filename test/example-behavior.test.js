import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mount as mountCode } from '../examples/behaviors/microlighter.js';

beforeEach(() => {
	window.happyDOM.settings.handleDisabledFileLoadingAsSuccess = true;
});

afterEach(() => {
	document.body.replaceChildren();
	delete document.body.dataset.demoPage;
	window.happyDOM.settings.handleDisabledFileLoadingAsSuccess = false;
	vi.restoreAllMocks();
});

it('leaves registration and themes to the shared loader on full demo pages', () => {
	document.body.dataset.demoPage = 'full';
	document.body.innerHTML = `<section><micro-lighter><pre>Authored code</pre></micro-lighter>
		<p data-composition-status hidden>Read the code here.</p></section>`;
	const get = vi.spyOn(customElements, 'get').mockReturnValue(undefined);
	const before = document.head.querySelectorAll('link').length;
	const cleanup = mountCode(document.querySelector('section'));
	try {
		expect(document.head.querySelectorAll('link')).toHaveLength(before);
		expect(get).not.toHaveBeenCalled();
	} finally {
		cleanup();
	}
});

it('cleans up an example-owned theme and error handler, and resets authored feedback on remount', () => {
	vi.spyOn(customElements, 'get').mockReturnValue(HTMLElement);
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	document.body.innerHTML = `<p data-composition-status hidden>Outside</p><section>
		<micro-lighter><pre>Authored code</pre></micro-lighter>
		<p data-composition-status hidden>Le code reste disponible.</p></section>`;
	const root = document.querySelector('section');
	const status = root.querySelector('[data-composition-status]');
	const themes = () =>
		[...document.head.querySelectorAll('link')].filter(
			(link) =>
				link.href ===
				'https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/themes/github.css',
		);
	const before = themes().length;
	let cleanup = mountCode(root);
	expect(themes()).toHaveLength(before + 1);
	const theme = themes().at(-1);
	theme.dispatchEvent(new Event('error'));
	expect(status.hidden).toBe(false);
	expect(status.textContent).toBe('Le code reste disponible.');
	expect(document.querySelector('[data-composition-status]').hidden).toBe(
		true,
	);
	expect(error).toHaveBeenCalledTimes(1);
	cleanup();
	expect(themes()).toHaveLength(before);
	cleanup = mountCode(root);
	expect(status.hidden).toBe(true);
	theme.dispatchEvent(new Event('error'));
	expect(status.hidden).toBe(true);
	expect(error).toHaveBeenCalledTimes(1);
	cleanup();
});

it('keeps an unavailable optional module scoped and suppresses late feedback after disposal', async () => {
	vi.spyOn(customElements, 'get').mockReturnValue(undefined);
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	document.body.innerHTML = `<section><micro-lighter><pre>Authored code</pre></micro-lighter>
		<p data-composition-status hidden>Read and select the code here.</p></section>`;
	const root = document.querySelector('section');
	const status = root.querySelector('[data-composition-status]');
	const cleanup = mountCode(root);
	await vi.waitFor(() => expect(status.hidden).toBe(false));
	expect(error).toHaveBeenCalledOnce();
	cleanup();
	status.hidden = true;
	error.mockClear();
	const dispose = mountCode(root);
	dispose();
	await vi.dynamicImportSettled();
	expect(status.hidden).toBe(true);
	expect(error).not.toHaveBeenCalled();
	expect(root.querySelector('pre').textContent).toBe('Authored code');
});

it('scopes the five-entry event log to its example, treats event data as text and cleans up before remounting', async () => {
	const { mount } = await import('../examples/behaviors/events.js');
	document.body.innerHTML = `<fullscreen-control id="event-demo"></fullscreen-control>
		<div id="event-log-content"></div><section>
		<fullscreen-control id="event-demo"></fullscreen-control>
		<div id="event-log-content"></div></section>`;
	const root = document.querySelector('section');
	const host = root.querySelector('fullscreen-control');
	const log = root.querySelector('#event-log-content');
	let cleanup = mount(root);
	const dispatch = (type) =>
		host.dispatchEvent(
			new CustomEvent(`fullscreen-control:${type}`, {
				detail: '<img src=x onerror=alert(1)>',
			}),
		);
	for (const type of ['enter', 'exit', 'enter', 'exit', 'enter', 'error'])
		dispatch(type);
	expect(log.children).toHaveLength(5);
	expect([...log.children].map((node) => node.textContent)).toEqual([
		expect.stringMatching(/^\[.+\] fullscreen-control:exit$/),
		expect.stringMatching(/^\[.+\] fullscreen-control:enter$/),
		expect.stringMatching(/^\[.+\] fullscreen-control:exit$/),
		expect.stringMatching(/^\[.+\] fullscreen-control:enter$/),
		expect.stringMatching(/^\[.+\] fullscreen-control:error$/),
	]);
	expect(document.querySelector('#event-log-content').children).toHaveLength(
		0,
	);
	expect(log.querySelector('img')).toBeNull();
	cleanup();
	log.replaceChildren();
	dispatch('enter');
	expect(log.children).toHaveLength(0);
	cleanup = mount(root);
	dispatch('exit');
	expect(log.children).toHaveLength(1);
	cleanup();
});
