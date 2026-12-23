export function mount(root) {
	const status = root.querySelector('[data-composition-status]');
	if (!root.querySelector('micro-lighter') || !status?.textContent.trim())
		throw new TypeError(
			'The MicroLighter example requires its code and authored failure message.',
		);

	status.hidden = true;
	// The full demo shell owns registration, grammar loading, and themes.
	if (root.ownerDocument.body.dataset.demoPage === 'full') return () => {};
	let active = true;
	const failed = (error) => {
		if (!active) return;
		status.hidden = false;
		console.error(
			'Optional MicroLighter example enhancement could not load:',
			error,
		);
	};
	const theme = root.ownerDocument.createElement('link');
	theme.rel = 'stylesheet';
	theme.href =
		'https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/themes/github.css';
	const themeFailed = () =>
		failed(new Error('The MicroLighter example theme could not load.'));
	theme.addEventListener('error', themeFailed);
	root.ownerDocument.head.appendChild(theme);
	// The element swallows grammar failures, so preload its required grammar.
	import('https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/grammars/javascript.js')
		.then(async () => {
			if (!active || customElements.get('micro-lighter')) return;
			await import('https://cdn.jsdelivr.net/npm/microlighter@2.2.0/dist/micro-lighter-element.min.js');
		})
		.catch(failed);
	return () => {
		active = false;
		theme.removeEventListener('error', themeFailed);
		theme.remove();
	};
}
