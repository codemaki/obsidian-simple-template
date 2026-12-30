import {
	App,
	PluginSettingTab,
	SettingDefinitionItem,
	SettingFileControl,
} from 'obsidian';
import { getCoreDefaultTemplate } from './core-config';
import { t } from './i18n';
import type SimpleTemplatePlugin from './main';
import { FolderPicker } from './modals';
import { isInFolder, SimpleTemplateSettings } from './rules';

export const DEFAULT_SETTINGS: SimpleTemplateSettings = {
	templateFolder: '',
	mode: 'picker',
	defaultTemplate: '',
	folderRules: [],
	excludedFolders: [],
};

const RULE_PREFIX = 'rule:';

export class SimpleTemplateSettingTab extends PluginSettingTab {
	icon = 'lucide-layout-template';

	constructor(
		app: App,
		private plugin: SimpleTemplatePlugin,
	) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const { settings } = this.plugin;
		return [
			{
				name: t('coreConflict'),
				desc: t('coreConflictDesc') + getCoreDefaultTemplate(this.app),
				visible: () => getCoreDefaultTemplate(this.app) !== '',
				searchable: false,
			},
			{
				name: t('templateFolder'),
				desc: t('templateFolderDesc'),
				control: { type: 'folder', key: 'templateFolder' },
			},
			{
				name: t('mode'),
				desc: t('modeDesc'),
				control: {
					type: 'dropdown',
					key: 'mode',
					options: {
						picker: t('modePicker'),
						fixed: t('modeFixed'),
					},
				},
			},
			{
				name: t('defaultTemplate'),
				desc: t('defaultTemplateDesc'),
				visible: () => settings.mode === 'fixed',
				control: this.templateControl('defaultTemplate'),
			},
			{
				type: 'list',
				heading: t('rules'),
				emptyState: t('rulesEmpty'),
				items: settings.folderRules.map((rule) => ({
					name: rule.folder,
					control: this.templateControl(
						RULE_PREFIX + rule.folder,
						t('rulePlaceholder'),
					),
				})),
				addItem: {
					name: t('rulesAdd'),
					action: () => void this.addRule(),
				},
				onDelete: (index) => {
					settings.folderRules.splice(index, 1);
					void this.saveAndUpdate();
				},
			},
			{
				type: 'list',
				heading: t('excluded'),
				emptyState: t('excludedEmpty'),
				items: settings.excludedFolders.map((folder) => ({
					name: folder,
				})),
				addItem: {
					name: t('rulesAdd'),
					action: () => void this.addExcluded(),
				},
				onDelete: (index) => {
					settings.excludedFolders.splice(index, 1);
					void this.saveAndUpdate();
				},
			},
		];
	}

	getControlValue(key: string): unknown {
		if (!key.startsWith(RULE_PREFIX)) return super.getControlValue(key);
		return this.findRule(key)?.template;
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		if (key.startsWith(RULE_PREFIX)) {
			const rule = this.findRule(key);
			if (!rule) return;
			rule.template = typeof value === 'string' ? value : '';
			await this.plugin.saveSettings();
		} else {
			await super.setControlValue(key, value);
		}
		this.refreshDomState();
	}

	private findRule(key: string) {
		return this.plugin.settings.folderRules.find(
			(rule) => RULE_PREFIX + rule.folder === key,
		);
	}

	private templateControl(
		key: string,
		placeholder?: string,
	): SettingFileControl {
		const isTemplate = (path: string) =>
			path.endsWith('.md') &&
			isInFolder(path, this.plugin.settings.templateFolder);
		return {
			type: 'file',
			key,
			placeholder,
			defaultValue: '',
			filter: (file) => isTemplate(file.path),
			validate: (path) =>
				path && !(isTemplate(path) && this.app.vault.getFileByPath(path))
					? t('invalidTemplate')
					: undefined,
		};
	}

	/** Lets the user pick a folder that is not in the list yet. */
	private async pickFolder(used: string[]): Promise<string | null> {
		const folders = this.app.vault
			.getAllFolders()
			.filter((folder) => !used.includes(folder.path));
		return (await new FolderPicker(this.app, folders).pick())?.path ?? null;
	}

	private async addRule(): Promise<void> {
		const { folderRules } = this.plugin.settings;
		const folder = await this.pickFolder(folderRules.map((r) => r.folder));
		if (!folder) return;
		folderRules.push({ folder, template: '' });
		await this.saveAndUpdate();
	}

	private async addExcluded(): Promise<void> {
		const { excludedFolders } = this.plugin.settings;
		const folder = await this.pickFolder(excludedFolders);
		if (!folder) return;
		excludedFolders.push(folder);
		await this.saveAndUpdate();
	}

	private async saveAndUpdate(): Promise<void> {
		await this.plugin.saveSettings();
		this.update();
	}
}
