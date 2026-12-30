import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderTemplate } from '../src/render.ts';
import { defaultChoice, matchFolder } from '../src/rules.ts';

const settings = {
	templateFolder: '_config/template',
	mode: 'picker',
	defaultTemplate: '_config/template/base.md',
	folderRules: [
		{ folder: 'work', template: '_config/template/work.md' },
		{ folder: 'work/private/log', template: '' },
		{ folder: 'both', template: '_config/template/work.md' },
	],
	excludedFolders: ['work/private', 'both'],
};

test('the deepest folder setting wins', () => {
	const match = (path) => matchFolder(path, settings);
	assert.deepEqual(match('work/a.md'), {
		type: 'template',
		path: '_config/template/work.md',
	});
	assert.deepEqual(match('work/private/a.md'), { type: 'skip' });
	assert.deepEqual(match('work/private/log/a.md'), { type: 'ask' });
	assert.deepEqual(match('both/a.md'), { type: 'skip' });
});

test('templates are skipped, similar names and the root do not match', () => {
	assert.deepEqual(matchFolder('_config/template/x/a.md', settings), {
		type: 'skip',
	});
	assert.equal(matchFolder('workshop/a.md', settings), null);
	assert.equal(matchFolder('a.md', settings), null);
	assert.equal(matchFolder('a.md', { ...settings, templateFolder: '' }), null);
});

test('default choice follows the mode', () => {
	assert.deepEqual(defaultChoice(settings), { type: 'ask' });
	assert.deepEqual(defaultChoice({ ...settings, mode: 'fixed' }), {
		type: 'template',
		path: '_config/template/base.md',
	});
	assert.deepEqual(
		defaultChoice({ ...settings, mode: 'fixed', defaultTemplate: '' }),
		{ type: 'ask' },
	);
});

test('variables', () => {
	const ctx = {
		title: '$& cost',
		formatDate: (format) => `<${format}>`,
		dateFormat: 'D',
		timeFormat: 'T',
	};
	assert.equal(
		renderTemplate(
			'{{title}} {{Date}} {{time}} {{date:YYYY-MM}} {{time:HH:mm}} {{other}}',
			ctx,
		),
		'$& cost <D> <T> <YYYY-MM> <HH:mm> {{other}}',
	);
});
