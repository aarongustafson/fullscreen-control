import { execFileSync } from 'node:child_process';
import {
	cpSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { it, expect } from 'vitest';

it.each(['9.8.7', '10.0.0-rc.1+build.2'])(
	'%s updates authored and displayed ESM pins and stages every compiled output',
	(version) => {
		const source = join(dirname(fileURLToPath(import.meta.url)), '..');
		const root = mkdtempSync(join(tmpdir(), 'fullscreen-control-version-'));
		try {
			const pkg = JSON.parse(
				readFileSync(join(source, 'package.json'), 'utf8'),
			);
			expect(pkg.scripts.version).toBe(
				'node scripts/update-demo-versions.js && npm run examples:build -- --stage && git add examples/esm/registration.html',
			);
			expect(pkg.scripts.postversion).toBe('git push --follow-tags');
			pkg.version = version;
			writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
			const index = JSON.parse(
				readFileSync('examples/index.json', 'utf8'),
			);
			for (const path of [
				'scripts',
				'examples',
				'demo',
				...index.publicFiles,
			])
				cpSync(join(source, path), join(root, path), {
					recursive: true,
				});
			symlinkSync(
				join(source, 'node_modules'),
				join(root, 'node_modules'),
				'dir',
			);
			execFileSync('git', ['init', '-q'], { cwd: root });
			execFileSync('npm', ['run', 'version', '--ignore-scripts'], {
				cwd: root,
				stdio: 'pipe',
			});
			const pin = `fullscreen-control@${version}/`;
			expect(
				readFileSync(
					join(root, 'examples/esm/registration.html'),
					'utf8',
				).split(pin),
			).toHaveLength(2);
			expect(
				readFileSync(join(root, 'demo/esm.html'), 'utf8').split(pin),
			).toHaveLength(3);
			const staged = execFileSync(
				'git',
				['diff', '--cached', '--name-only'],
				{
					cwd: root,
					encoding: 'utf8',
				},
			)
				.trim()
				.split('\n');
			for (const path of [
				'demo/index.html',
				'demo/esm.html',
				'demo/unpkg.html',
				'demo/styles.css',
				'demo/example-behaviors.js',
				'examples/catalog.json',
				'examples/assets/sample.mp4',
				'examples/assets/frame.html',
				'examples/esm/registration.html',
			])
				expect(staged).toContain(path);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	},
);
