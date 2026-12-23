export function mount(root) {
	const host = root.querySelector('#event-demo');
	const log = root.querySelector('#event-log-content');
	if (!host || !log)
		throw new TypeError(
			'The fullscreen events example requires its control and log.',
		);

	const listeners = ['enter', 'exit', 'error'].map((type) => {
		const listener = () => {
			const entry = log.ownerDocument.createElement('p');
			entry.className = 'event';
			entry.textContent = `[${new Date().toLocaleTimeString()}] fullscreen-control:${type}`;
			log.appendChild(entry);
			while (log.children.length > 5) log.firstElementChild.remove();
		};
		host.addEventListener(`fullscreen-control:${type}`, listener);
		return [type, listener];
	});
	return () => {
		for (const [type, listener] of listeners)
			host.removeEventListener(`fullscreen-control:${type}`, listener);
	};
}
