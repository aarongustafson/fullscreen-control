// Type definitions for fullscreen-control web component
// Project: fullscreen-control
// Definitions by: Aaron Gustafson

export type FullscreenControlEnterEvent = CustomEvent<void>;
export type FullscreenControlExitEvent = CustomEvent<void>;

export interface FullscreenControlErrorDetail {
	action: 'enter' | 'exit';
	error: unknown;
	target: Element;
}

export type FullscreenControlErrorEvent =
	CustomEvent<FullscreenControlErrorDetail>;

export class FullscreenControlElement extends HTMLElement {
	/** Visible button text. Supports the `{name}` token. */
	buttonText: string;
	/** Optional aria-label text. Supports the `{name}` token. */
	buttonLabel: string;
	/** Fullscreen the first video/iframe (default), or the wrapper and its controls. */
	target: 'media' | 'self';
	/** Visible exit text in self mode. Supports the `{name}` token. */
	exitText: string;
	/** Optional exit aria-label in self mode. Supports the `{name}` token. */
	exitLabel: string;
	/** Visible failure feedback in self mode; inserted as plain text. */
	errorText: string;
	/** Failure feedback; takes precedence over errorText. */
	get errorMessage(): string;
	set errorMessage(value: string | null | undefined);

	/** Programmatically enters fullscreen mode. */
	enterFullscreen(): Promise<void>;
	/** Programmatically exits fullscreen mode. */
	exitFullscreen(): Promise<void>;
	/** Toggles fullscreen mode based on the current state. */
	toggleFullscreen(): void;

	addEventListener(
		type: 'fullscreen-control:enter',
		listener: (event: FullscreenControlEnterEvent) => void,
		options?: boolean | AddEventListenerOptions,
	): void;
	addEventListener(
		type: 'fullscreen-control:exit',
		listener: (event: FullscreenControlExitEvent) => void,
		options?: boolean | AddEventListenerOptions,
	): void;
	addEventListener(
		type: 'fullscreen-control:error',
		listener: (event: FullscreenControlErrorEvent) => void,
		options?: boolean | AddEventListenerOptions,
	): void;
	addEventListener(
		type: string,
		listener: EventListenerOrEventListenerObject,
		options?: boolean | AddEventListenerOptions,
	): void;
}

declare global {
	interface HTMLElementTagNameMap {
		'fullscreen-control': FullscreenControlElement;
	}
}
