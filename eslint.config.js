import eslintConfig from '@open-wc/eslint-config';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
	...eslintConfig,
	eslintConfigPrettier,
	{
		files: ['scripts/**/*.js', 'share-card/*.mjs'],
		rules: {
			'import-x/no-extraneous-dependencies': [
				'error',
				{ devDependencies: true },
			],
		},
	},
	{
		ignores: [
			'node_modules/**',
			'coverage/**',
			'demo/**',
			'playwright-report/**',
			'test-results/**',
			'test/**/*.ts',
			'_site/**',
		],
	},
	{
		files: ['demo/**/*.html', 'examples/**/*.js'],
		rules: {
			// Allow CDN imports in demo files
			'import-x/no-unresolved': [
				'error',
				{
					ignore: ['^https://'],
				},
			],
		},
	},
];
