import { FileView, TAbstractFile, TFile } from 'obsidian';
import type SimpleTemplatePlugin from './main';

/** How long after its creation a note may be opened and still count as new. */
const OPEN_WINDOW_MS = 5000;

/**
 * Applies templates to blank notes that were created without going through
 * {@link interceptNewNotes}: by other plugins, or before Obsidian 1.16.
 *
 * The vault reports every new file, including those from sync or other apps.
 * Only notes that are opened right after they appear are treated as created by
 * the user.
 */
export class NewNoteWatcher {
	private pending = new Map<TFile, number>();
	private queue: Promise<void> = Promise.resolve();

	constructor(private plugin: SimpleTemplatePlugin) {}

	/** Call when the layout is ready: until then, `create` fires for every file. */
	start(): void {
		const { plugin } = this;
		const { vault, workspace } = plugin.app;

		plugin.registerEvent(vault.on('create', (file) => this.onCreate(file)));
		plugin.registerEvent(
			workspace.on('file-open', (file) => this.checkOpened(file)),
		);
		// Covers notes opened in a background tab, which are never "active".
		plugin.registerEvent(
			workspace.on('layout-change', () => this.checkOpened(null)),
		);
		plugin.registerEvent(
			vault.on('rename', (file) => {
				if (file instanceof TFile) {
					this.run(() => plugin.templates.updateTitle(file));
				}
			}),
		);
	}

	/** Leaves a new note alone, for one that already had its template picked. */
	ignore(file: TFile): void {
		this.pending.delete(file);
	}

	private onCreate(file: TAbstractFile): void {
		if (!(file instanceof TFile)) return;
		if (file.extension !== 'md' || file.stat.size > 0) return;
		this.pending.set(file, Date.now());
	}

	private checkOpened(activeFile: TFile | null): void {
		if (this.pending.size === 0) return;

		const opened = new Set<TFile | null>([activeFile]);
		this.plugin.app.workspace.iterateAllLeaves(({ view }) => {
			if (view instanceof FileView) opened.add(view.file);
		});
		for (const [file, createdAt] of this.pending) {
			if (Date.now() - createdAt > OPEN_WINDOW_MS) {
				this.pending.delete(file);
			} else if (opened.has(file)) {
				this.pending.delete(file);
				this.run(() => this.handle(file));
			}
		}
	}

	/** One at a time, so several new notes never stack their pickers. */
	private run(task: () => Promise<void>): void {
		this.queue = this.queue.then(() => this.plugin.report(task));
	}

	private async handle(file: TFile): Promise<void> {
		const { templates } = this.plugin;
		if (!(await this.isBlank(file))) return;
		const picked = await templates.pickForPath(file.path, 'created');
		if (picked === null || picked === 'blank') return;
		if (await this.isBlank(file)) await templates.applyTo(file, picked);
	}

	private async isBlank(file: TFile): Promise<boolean> {
		const { vault } = this.plugin.app;
		if (vault.getFileByPath(file.path) !== file) return false;
		return (await vault.read(file)).trim() === '';
	}
}
