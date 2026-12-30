import { App, FuzzySuggestModal, TFile, TFolder } from 'obsidian';
import { t } from './i18n';

/** Resolves to the chosen item, or `null` when the user closes the modal. */
abstract class PickerModal<T> extends FuzzySuggestModal<T> {
	private resolve: (item: T | null) => void = () => {};

	pick(): Promise<T | null> {
		return new Promise((resolve) => {
			this.resolve = resolve;
			this.open();
		});
	}

	onChooseItem(item: T): void {
		this.resolve(item);
	}

	onClose(): void {
		super.onClose();
		// Obsidian closes the modal before it calls onChooseItem, so give a
		// choice the chance to resolve first.
		window.setTimeout(() => this.resolve(null), 0);
	}
}

export type TemplateOption = TFile | 'blank';

export class TemplatePicker extends PickerModal<TemplateOption> {
	constructor(
		app: App,
		private options: TemplateOption[],
		private templateFolder: string,
		cancelText: string,
	) {
		super(app);
		this.emptyStateText = t('pickerEmpty');
		this.setPlaceholder(t('pickerPlaceholder'));
		this.setInstructions([
			{ command: '↵', purpose: t('pickerChoose') },
			{ command: 'esc', purpose: cancelText },
		]);
	}

	getItems(): TemplateOption[] {
		return this.options;
	}

	getItemText(option: TemplateOption): string {
		if (option === 'blank') return t('blankNote');
		return option.path
			.slice(this.templateFolder.length + 1)
			.replace(/\.md$/, '');
	}
}

export class FolderPicker extends PickerModal<TFolder> {
	constructor(
		app: App,
		private folders: TFolder[],
	) {
		super(app);
		this.setPlaceholder(t('folderPlaceholder'));
	}

	getItems(): TFolder[] {
		return this.folders;
	}

	getItemText(folder: TFolder): string {
		return folder.path;
	}
}
