import { MarkdownView, moment, Notice, TFile } from 'obsidian';
import { isDailyNotePath, readTemplatesConfig } from './core-config';
import { t } from './i18n';
import type SimpleTemplatePlugin from './main';
import { TemplateOption, TemplatePicker } from './modals';
import { renderTemplate } from './render';
import { defaultChoice, isInFolder, matchFolder } from './rules';

/** A template, a blank note, or `null` when the user closed the picker. */
export type PickResult = TemplateOption | null;

/** Whether the note is about to be created, or exists already. */
export type PickMoment = 'create' | 'created';

interface AppliedTemplate {
	content: string;
	render: (title: string) => string;
}

/** Finds, picks, and applies templates. */
export class TemplateService {
	private applied = new WeakMap<TFile, AppliedTemplate>();

	constructor(private plugin: SimpleTemplatePlugin) {}

	list(): TFile[] {
		const { templateFolder } = this.plugin.settings;
		return this.plugin.app.vault
			.getMarkdownFiles()
			.filter((file) => isInFolder(file.path, templateFolder))
			.sort((a, b) => a.path.localeCompare(b.path));
	}

	/** Shows the picker. Without any templates, the note is simply blank. */
	async pick(when: PickMoment): Promise<PickResult> {
		const options: TemplateOption[] = this.list();
		if (options.length === 0) {
			new Notice(t('noTemplates'));
			return 'blank';
		}
		// An existing note stays blank when the picker is closed.
		if (when === 'create') options.push('blank');
		return new TemplatePicker(
			this.plugin.app,
			options,
			this.plugin.settings.templateFolder,
			t(when === 'create' ? 'pickerCancelCreate' : 'pickerCancel'),
		).pick();
	}

	/** Finds the template for a new note, asking the user when needed. */
	async pickForPath(path: string, when: PickMoment): Promise<PickResult> {
		const { app, settings } = this.plugin;
		let choice = matchFolder(path, settings);
		if (!choice) {
			// Daily notes have their own template setting in Obsidian.
			if (await isDailyNotePath(app, path)) return 'blank';
			choice = defaultChoice(settings);
		}
		if (choice.type === 'skip') return 'blank';
		if (choice.type === 'template') {
			const template = app.vault.getFileByPath(choice.path);
			if (template) return template;
			new Notice(t('templateMissing') + choice.path);
		}
		return this.pick(when);
	}

	/** Reads a template once, so it can be rendered again for another title. */
	private async load(template: TFile): Promise<(title: string) => string> {
		const { app } = this.plugin;
		const raw = await app.vault.cachedRead(template);
		const { dateFormat, timeFormat } = await readTemplatesConfig(app);
		const now = moment();
		return (title) =>
			renderTemplate(raw, {
				title,
				formatDate: (format) => now.format(format),
				dateFormat,
				timeFormat,
			});
	}

	/** Fills a note from a template, unless it got content in the meantime. */
	async applyTo(file: TFile, template: TFile): Promise<void> {
		const render = await this.load(template);
		const content = render(file.basename);
		let written = false;
		await this.plugin.app.vault.process(file, (data) => {
			written = data.trim() === '';
			return written ? content : data;
		});
		if (written) this.applied.set(file, { content, render });
	}

	/** Creates and opens a note, blank or from a template. */
	async createNote(option: TemplateOption): Promise<void> {
		const { vault, workspace, fileManager } = this.plugin.app;
		const sourcePath = workspace.getActiveFile()?.path ?? '';
		const parent = fileManager.getNewFileParent(sourcePath);
		const prefix = parent.isRoot() ? '' : `${parent.path}/`;

		let name = t('untitled');
		for (let i = 1; vault.getAbstractFileByPath(`${prefix}${name}.md`); i++) {
			name = `${t('untitled')} ${i}`;
		}

		const render =
			option === 'blank' ? () => '' : await this.load(option);
		const content = render(name);
		const file = await vault.create(`${prefix}${name}.md`, content);
		// An empty template makes a blank note, which would open the picker again.
		this.plugin.watcher.ignore(file);
		this.applied.set(file, { content, render });
		await workspace.getLeaf(false).openFile(file, {
			active: true,
			state: { mode: 'source' },
			eState: { rename: 'all' },
		});
	}

	/**
	 * New notes are called "Untitled" until the user names them, which is after
	 * the template was applied. Fill in the title again when that happens, but
	 * only while the note is exactly as the template left it.
	 */
	async updateTitle(file: TFile): Promise<void> {
		const applied = this.applied.get(file);
		if (!applied) return;
		const content = applied.render(file.basename);
		if (content === applied.content) return;

		if (this.hasUnsavedEdits(file, applied.content)) {
			this.applied.delete(file);
			return;
		}
		let written = false;
		await this.plugin.app.vault.process(file, (data) => {
			written = data === applied.content;
			return written ? content : data;
		});
		if (written) this.applied.set(file, { ...applied, content });
		else this.applied.delete(file);
	}

	/** Editors save with a delay, so the file alone can be out of date. */
	private hasUnsavedEdits(file: TFile, content: string): boolean {
		return this.plugin.app.workspace
			.getLeavesOfType('markdown')
			.some(
				({ view }) =>
					view instanceof MarkdownView &&
					view.file === file &&
					view.getViewData() !== content,
			);
	}
}
