# `fullscreen-control` Web Component

[![npm version](https://img.shields.io/npm/v/@aarongustafson/fullscreen-control.svg)](https://www.npmjs.com/package/@aarongustafson/fullscreen-control)
[![CI status](https://img.shields.io/github/actions/workflow/status/aarongustafson/fullscreen-control/ci.yml?branch=main&label=CI)](https://github.com/aarongustafson/fullscreen-control/actions/workflows/ci.yml)
[![Minified + gzipped size](https://img.shields.io/bundlejs/size/@aarongustafson/fullscreen-control?format=minzip&label=min%2Bgzip)](https://bundlejs.com/?q=@aarongustafson/fullscreen-control)
[![License](https://img.shields.io/npm/l/@aarongustafson/fullscreen-control)](https://github.com/aarongustafson/fullscreen-control/blob/main/LICENSE)
[![Type definitions](https://img.shields.io/npm/types/@aarongustafson/fullscreen-control)](https://github.com/aarongustafson/fullscreen-control/blob/main/fullscreen-control.d.ts)

Adds a fullscreen button to the first video or iframe inside a light-DOM custom
element. By default, the media itself enters fullscreen; the host and button do not.
Set `target="self"` to fullscreen the wrapper and all its contents instead,
including text, links, and other controls.
Author native media controls and useful links so the content remains usable
before JavaScript loads or when fullscreen is unavailable.

## Demos

- [Full examples](https://aarongustafson.github.io/fullscreen-control/demo/) ([source](./demo/index.html))
- [esm.sh class import](https://aarongustafson.github.io/fullscreen-control/demo/esm) ([source](./demo/esm.html))
- [unpkg automatic registration](https://aarongustafson.github.io/fullscreen-control/demo/unpkg) ([source](./demo/unpkg.html))

## Installation and registration

```bash
npm install @aarongustafson/fullscreen-control
```

Import the definition module to register the default tag automatically:

```javascript
import '@aarongustafson/fullscreen-control/define.js';
```

The package root and `fullscreen-control.js` export only the class. For manual
registration, import the class and register it once:

```javascript
import { FullscreenControlElement } from '@aarongustafson/fullscreen-control';

customElements.define('fullscreen-control', FullscreenControlElement);
```

Importing `define.js` already calls `defineFullscreenControl()`. Calling that
helper again for an existing tag returns `true`; it does not defer registration.
Without a usable browser registry, it returns `false`. Reusing the already
registered constructor for another unregistered tag throws `NotSupportedError`.
For a custom tag, use a class-only import without importing `define.js`.
The injected selectors target `fullscreen-control`, so custom tags also need
author-provided host and button layout rules.
The module still loads a class extending `HTMLElement`; the guard does not make
imports safe in a DOM-free server process.

## Basic use and fallback

```html
<fullscreen-control>
  <video src="video.webm" controls aria-label="Product demonstration">
    <track kind="captions" src="captions.vtt" srclang="en" label="English" />
    <a href="video.webm">Open the video</a>
  </video>
</fullscreen-control>
<p><a href="transcript.html">Read the transcript and visual description</a>.</p>
```

Use your own media, captions, and equivalent descriptions. The component adds
`controls` to videos after enhancement, but author it in HTML for the
no-JavaScript fallback. Do not rely on video fallback children alone for
loading errors; keep a visible direct link or transcript outside the video.

For embedded content:

```html
<fullscreen-control>
  <iframe
    src="presentation.html"
    title="Product presentation"
    allow="fullscreen"
    allowfullscreen
  ></iframe>
</fullscreen-control>
<a href="presentation.html">Read the presentation outside the frame</a>
```

The component adds fullscreen permission attributes to iframes. Its current
enhancement replaces the iframe’s `allow` attribute with `fullscreen`; it does
not preserve other permission directives. Check your embed’s needs and the
page’s Permissions Policy before adopting it.

## Labels and localization

| Attribute       | Property       | Default                                                                 | Behavior                                                                                     |
| --------------- | -------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `button-text`   | `buttonText`   | `"View fullscreen"`                                                     | Visible text; missing or empty values use the default.                                       |
| `button-label`  | `buttonLabel`  | `""`                                                                    | Optional accessible name. Empty or identical resolved labels omit `aria-label`.              |
| `exit-text`     | `exitText`     | `"Exit fullscreen"`                                                     | Visible exit text when the wrapper is fullscreen in self mode. Supports `{name}`.            |
| `exit-label`    | `exitLabel`    | `""`                                                                    | Optional exit accessible name in self mode. Supports `{name}`.                               |
| `error-text`    | `errorText`    | `"Unable to change fullscreen. Try again or use the browser controls."` | Plain-text entry/exit failure feedback in self mode.                                         |
| `error-message` | `errorMessage` | Falls back to `errorText`.                                              | Preferred failure message in self mode; a nonempty value takes precedence over `error-text`. |

These string properties reflect to their attributes. Setting `null`, `undefined`,
or an empty string removes the attribute. Getters return the defaults above.
The bundled TypeScript declarations retain the string-valued public API.
`errorText` still reads the legacy attribute and its default; `errorMessage`
reads the effective message. Changing either attribute updates visible failure
feedback without replacing the button or status region.
An overridden legacy value does not rewrite unchanged live-region text.

Every `{name}` token uses the target’s first truthy `aria-label`, then `title`,
otherwise an empty string. Empty strings fall through; whitespace is not trimmed.
This is not a full accessible-name calculation: `aria-labelledby`, ancestor
naming attributes, captions, and other native naming sources are not consulted.
Names are inserted as literal text, not parsed as HTML or interpreted as
replacement patterns. Values such as `$&` or `$$` remain unchanged.
In self mode, these are the host’s native `aria-label` and `title` attributes,
not a descendant’s. In media mode, they belong to the selected descendant
video or iframe, not the host. Changes to the target’s `aria-label` or `title`
queue button text and label updates.
The entry and exit labels are separate; an entry `button-label` is not reused
for the exit action.

Author translated labels and set the content language:

```html
<fullscreen-control lang="ja" button-text="全画面表示">
  <video src="video.webm" controls aria-label="製品の紹介"></video>
</fullscreen-control>
```

When providing a distinct `button-label`, include the visible wording in that
name so speech-input users can refer to what they see. Localize the media’s name,
fallback instructions, captions, and descriptions too.

## Fullscreen a wrapper

Use `target="self"` to keep content and its controls together in fullscreen.
No video or iframe is required. The component adds its own button and status
region without moving, cloning, or replacing authored content.

```html
<fullscreen-control
  target="self"
  aria-label="Product presentation"
  button-text="View fullscreen"
  exit-text="Exit fullscreen"
  error-message="Fullscreen is unavailable. You can still read the presentation here."
>
  <h2>Product presentation</h2>
  <p>Keep the presentation and its links together.</p>
  <a href="presentation.html">Read the full presentation</a>
</fullscreen-control>
```

`target` reflects the matching attribute. Missing or empty values use `"media"`,
the existing first-video-or-iframe behavior. Only `"media"` and `"self"` are
accepted; other values log a warning and do not create controls. A target change
while fullscreen entry is pending or fullscreen is active is deferred so it
doesn’t remove the Exit button. It takes effect after entry fails or fullscreen
exits.

Media mode without a video or iframe logs a warning and adds no button.
Inserting a media element as a direct child, or a wrapper containing media,
lets the component initialize again. Native content remains usable while it
waits for a target.

In self mode, the button changes to the exit wording on an observed fullscreen
transition. Entry from the button focuses that same button inside fullscreen;
exit returns focus to it. Native Tab navigation still reaches the content and
its controls. Programmatic entry doesn’t move focus. Author a name for the
wrapper and make overflowing code keyboard-scrollable when including code.
Keyboard navigation follows browser preferences; Safari may require Option-Tab
to reach buttons when full keyboard navigation is off.

The default self-mode button sits in normal flow after the content. The
fullscreen host has an opaque Canvas/CanvasText surface, padding, and scrolling.
Override its `:fullscreen` styling for your layout, keeping the exit control
visible and reachable.

### Compose with MicroLighter

[MicroLighter](https://github.com/davatron5000/microlighter) provides highlighting,
Copy, and line numbers. Wrap its element in self mode:

```html
<fullscreen-control target="self" aria-label="Greeting example">
  <micro-lighter
    language="javascript"
    controls="copy"
    line-numbers
    data-syntax-theme="github"
  >
    <pre
      tabindex="0"
      aria-label="Greeting code"
    ><code>console.log("Hello");</code></pre>
  </micro-lighter>
</fullscreen-control>
```

Load MicroLighter’s element module and theme separately, following its
installation instructions. It isn’t a runtime dependency of this package.
The [main demo](https://aarongustafson.github.io/fullscreen-control/demo/#microlighter-example)
loads version 2.2.0 from jsDelivr and includes loading and failure messages.
MicroLighter uses its own shadow root
for controls; `fullscreen-control` remains light DOM and doesn’t style those controls.
Style them through MicroLighter’s documented parts.

Copy permissions, feedback, and localization belong to MicroLighter, not this
component. The demo uses its English controls and retains selectable code if
copying fails. A blocked module leaves the code readable; fullscreen works
independently. Neither component is required to read the unenhanced code.

## Methods and events

| Method               | Return          | Behavior                                                                    |
| -------------------- | --------------- | --------------------------------------------------------------------------- |
| `enterFullscreen()`  | `Promise<void>` | Requests fullscreen for the selected target; normally needs a user gesture. |
| `exitFullscreen()`   | `Promise<void>` | Requests exit only when this target is fullscreen.                          |
| `toggleFullscreen()` | `void`          | Starts entry or exit without returning its promise.                         |

The component logs request failures, including unavailable APIs, to the console.
In self mode, it also shows `errorMessage` in a generated `role="status"` region.
The message clears on the next attempt; a failed request leaves the button
available for retry and doesn’t claim the fullscreen state changed. The methods
do not return a success flag. Media mode adds no visible failure message.
Keep native controls and fallback links usable, and provide authored, localized
recovery guidance when fullscreen is important to a task. There is no simulated
fullscreen or expanded-view fallback.

`fullscreen-control:error` lets applications provide their own recovery UI in
either mode. It fires after logging and any status update, with
`detail: { action, error, target }`: `action` is `"enter"` or `"exit"`, `error`
is the caught value (`unknown` in TypeScript), and `target` is the element
involved in that request. It bubbles, is composed, and is not cancelable.
Missing-target warnings and exit calls when this target is not fullscreen do
not emit it. Catching a request failure still fulfills the existing method's
promise; it does not signal success.

| Event                      | Detail | Behavior                                               |
| -------------------------- | ------ | ------------------------------------------------------ |
| `fullscreen-control:enter` | `null` | Observed transition into fullscreen for this target.   |
| `fullscreen-control:exit`  | `null` | Observed transition out of fullscreen for this target. |

Both are bubbling, composed `CustomEvent` events with `detail === null`.
The existing declaration aliases use `CustomEvent<void>` to indicate no
application payload; that annotation does not change the browser value.
The events report observed
`fullscreenchange` transitions, not merely a request. Vendor-prefixed request
methods are attempted as fallbacks, but prefixed-only change events are not
observed. Do not treat method completion as proof that fullscreen succeeded.

```javascript
const control = document.querySelector('fullscreen-control');
control.addEventListener('fullscreen-control:exit', () => {
  console.log('Media left fullscreen');
});
```

## Styling and focus

There is no shadow root. The component injects one shared style element per
document: the default host is relatively positioned and inline-block, with an
absolutely positioned native button at the top-right in media mode. In self mode,
the button stays in normal flow after the content. It honors `hidden` and
retains native focus styling. Only the fullscreen wrapper gets a
Canvas/CanvasText surface.

| CSS custom property                             | Default  | Purpose                             |
| ----------------------------------------------- | -------- | ----------------------------------- |
| `--fullscreen-control-button-inset-block-start` | `0.5rem` | Block-start offset for the overlay. |
| `--fullscreen-control-button-inset-inline-end`  | `0.5rem` | Inline-end offset for the overlay.  |

Leave room for long labels, enlarged text, and native playback controls.
The [demo styles](./demo/styles.css) keep the media and overlay in one grid
cell, allowing the media area to grow with the button label.
See the [icon example](https://aarongustafson.github.io/fullscreen-control/demo/#icon-button)
and [color example](https://aarongustafson.github.io/fullscreen-control/demo/#custom-colors)
for optional styling. Give icon-only buttons an authored, translated
`button-label` and a visible explanation nearby.

Keep foreground/background pairs together, including hover, and retain the
native focus indicator. Avoid opacity-based dimming and blanket
`forced-color-adjust: none`. Check text contrast and button boundaries over
the media, not just against the page background.

The button gets `aria-controls`, using an existing target ID or generating one.
Name and ID attribute changes update its label and association. Activation
through the component’s button requests focus return after an observed exit.
Programmatic entry does not set that request. Escape handling and native
fullscreen controls depend on browser support and focus within embedded content.
The component adds `role="group"` only when the author did not provide a role.

## Lifecycle and browser limits

Initialization is scheduled for an animation frame, with a timer fallback.
Disconnecting invalidates pending requests for component feedback and setup:
an old rejection cannot update a reconnected instance, emit its error event,
or block its new controls. This does not cancel the browser's native fullscreen
request; observed native transitions remain authoritative.
If the native target is already fullscreen when setup resumes, the component
restores its exit wording and Escape handling without manufacturing an entry
event for a transition it did not observe.
Direct-child media or wrapper insertion/removal rebuilds the enhancement;
changes inside an unchanged nested wrapper are not watched for media replacement.
In self mode, descendant changes do not rebuild the enhancement or replace
authored content and nested controls. Label changes update the button
without rebuilding it.

Disconnecting cancels scheduled work, removes the button, status region, and listeners,
disconnects observers, and restores patched target attribute methods. It does
not remove the shared style element or restore generated IDs, roles, video
controls, or iframe permission attributes. Rebuilding can replace a focused
button; manage focus when changing the media structure.

This component needs Custom Elements, ES modules, and a supported
[Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API).
Entry normally needs a user gesture. A document’s
[Permissions Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/fullscreen)
can deny fullscreen, including within an iframe; permission attributes cannot
override that restriction.
It uses light DOM, not Shadow DOM. Platform video fullscreen, embedded-content
policies, and mobile browser behavior differ; older engines may need polyfills
or may only offer their native media controls.

Automated tests cover Chromium, Firefox, and WebKit, study-palette substitution,
light/dark rendering, focus, names, lifecycle, reflow, and fallbacks. Bundled
Ubuntu WebKit’s native dark ButtonText/ButtonFace contrast is a known limitation
tracked separately from the study palettes. Root-font enlargement does not
prove browser zoom. Real Windows Contrast themes, Firefox custom colors,
mobile hardware, assistive technology, and platform-specific fullscreen
behavior still need acceptance testing.

## Development

Follow [the development setup](CONTRIBUTING.md#development-setup) for the
required Node.js/npm versions and a clean dependency install.

Edit the walkthrough in [examples/](./examples/) and run
`npm run examples:build`. The compiler generates the demos and the published
[example catalog](./examples/catalog.json) from those inputs. Don’t edit
generated demo HTML or styles directly; see the [authoring guide](./examples/README.md).
`npm run examples:check` checks for stale output, and `npm run pages:build`
stages the public site under `_site/` without deploying it.

On full demo pages, the shared loader owns MicroLighter’s registration and
themes. Inline adapters preload the required JavaScript grammar and supply
their own optional registration and theme setup, with cleanup and authored
feedback when that enhancement fails.

Browser CI uses the official Playwright image rather than downloading browser
engines and system packages on each run. Keep its version in
`.github/workflows/ci.yml` aligned with the locked Playwright packages;
`test/browser-ci.test.js` checks that match and the suite/job timeout ordering.
CI uses one worker with a 10-minute suite limit inside a 20-minute job.
Failed tests retain traces in `test-results/`, uploaded as
`browser-failure-evidence` for seven days. Inspect a downloaded trace with
`npx playwright show-trace path/to/trace.zip`. Traces can include page and
network data, so review their contents before sharing.

```bash
npm test
npm run test:coverage
npm run test:browser
npm run lint
npm run format
node scripts/serve.js
```

Open <http://127.0.0.1:4183/demo/index.html>. Install the Playwright engines if
the browser runner reports them missing. The demos use a small, locally
generated silent clip, with a visible description of its complete content.
Playback needs H.264/MP4 support; use the local text presentation if the clip cannot
play in your browser.
To regenerate its [authored source](./examples/media/sample.mp4) with the
installed Chromium engine, run `node scripts/create-demo-video.js`, then
`npm run examples:build`. The script aligns the recorded MP4’s
media duration with its encoded frames so native players can reach the end.
It contains no third-party footage.
The text presentation is also local. CDN examples still require their named
CDN in normal use; tests intercept those modules with the checked-out source.

## License

MIT © [Aaron Gustafson](https://www.aaron-gustafson.com/)
