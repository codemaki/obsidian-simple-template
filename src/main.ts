import { Notice, Plugin } from 'obsidian';
import { readTemplatesConfig } from './core-config';
import { t } from './i18n';
import { interceptNewNotes } from './new-note-interceptor';
import { NewNoteWatcher } from './new-note-watcher';
import { SimpleTemplateSettings } from './rules';
import { DEFAULT_SETTINGS, SimpleTemplateSettingTab } from './settings';
import { TemplateService } from './templates';

export default class SimpleTemplatePlugin extends Plugin {
	settings!: SimpleTemplateSettings;
	templates = new TemplateService(this);
	watcher = new NewNoteWatcher(this);

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new SimpleTemplateSettingTab(this.app, this));

		this.addCommand({
			id: 'create-note',
			name: t('commandCreate'),
			icon: 'lucide-layout-template',
			callback: () => void this.report(() => this.createFromTemplate()),
		});

		this.app.workspace.onLayoutReady(() => {
			interceptNewNotes(this);
			this.watcher.start();
		});
	}

	async loadSettings() {
		const saved =
			(await this.loadData()) as Partial<SimpleTemplateSettings> | null;
		this.settings = { ...structuredClone(DEFAULT_SETTINGS), ...saved };
		if (!saved) {
			// First run: start from the folder of the Templates core plugin.
			const { folder } = await readTemplatesConfig(this.app);
			this.settings.templateFolder = folder;
		}
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private async createFromTemplate(): Promise<void> {
		const picked = await this.templates.pick('create');
		if (picked) await this.templates.createNote(picked);
	}

	/** Runs a task and tells the user when it fails. */
	async report(task: () => Promise<void>): Promise<void> {
		try {
			await task();
		} catch (error) {
			console.error('Simple Template:', error);
			new Notice(
				t('failed') +
					(error instanceof Error ? error.message : String(error)),
			);
		}
	}
}
