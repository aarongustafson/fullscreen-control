import { defineFullscreenControl } from '@aarongustafson/fullscreen-control/define.js';

const registered: boolean = defineFullscreenControl();
const element = document.createElement('fullscreen-control');
element.errorMessage = 'Use native controls.';
element.addEventListener('fullscreen-control:error', ({ detail }) => {
	const action: 'enter' | 'exit' = detail.action;
	void action;
});
void registered;
