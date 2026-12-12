import {
	FullscreenControlElement,
	type FullscreenControlEnterEvent,
	type FullscreenControlExitEvent,
} from '@aarongustafson/fullscreen-control';

const element = new FullscreenControlElement();
element.errorMessage = 'Try native controls.';
element.errorMessage = null;
element.errorMessage = undefined;
element.errorText = 'Legacy message';
element.target = 'self';
const entered: (event: CustomEvent<void>) => void = (
	event: FullscreenControlEnterEvent,
) => void event;
const exited: (event: CustomEvent<void>) => void = (
	event: FullscreenControlExitEvent,
) => void event;
element.addEventListener('fullscreen-control:enter', entered);
element.addEventListener('fullscreen-control:exit', exited);
element.addEventListener('fullscreen-control:error', ({ detail }) => {
	const action: 'enter' | 'exit' = detail.action;
	const target: Element = detail.target;
	if (detail.error instanceof Error) console.error(detail.error.message);
	void [action, target];
});
const entry: Promise<void> = element.enterFullscreen();
const exit: Promise<void> = element.exitFullscreen();
const toggle: void = element.toggleFullscreen();
void [entry, exit, toggle];
