import {
	NewNoteOptions,
	normalizePath,
	TFile,
	WorkspaceLeaf,
} from 'obsidian';
import { getCoreDefaultTemplate } from './core-config';
import type SimpleTemplatePlugin from './main';
import type { PickResult } from './templates';

/** The parts of `FileManager` that not every supported version has. */
interface NoteCreator {
	createNewNote?: (options?: NewNoteOptions) => Promise<TFile>;
	canCreateFileWithExt?: (extension: string) => boolean;
}

/**
 * Chooses the template before Obsidian creates a note, so that closing the
 * picker creates nothing.
 *
 * Obsidian has no event for this, so `FileManager.createNewNote` is wrapped
 * while the plugin is enabled. It exists since Obsidian 1.16; on older versions
 * {@link NewNoteWatcher} fills in the note after it was created.
 */
export function interceptNewNotes(plugin: SimpleTemplatePlugin): void {
	const fileManager = plugin.app.fileManager as unknown as NoteCreator;
	const original = fileManager.createNewNote;
	if (!original) return;

	let enabled = true;
	const wrapper = async (options: NewNoteOptions = {}): Promise<TFile> => {
		const create = () => original.call(fileManager, options);

		// `createNewNote` also makes other files, such as "Board.canvas".
		const extension = /\.([^./]+)$/.exec(options.name ?? '')?.[1] ?? 'md';
		const isNote =
			extension === 'md' || !fileManager.canCreateFileWithExt?.(extension);
		if (!enabled || !isNote || getCoreDefaultTemplate(plugin.app)) {
			return create();
		}

		const linkTab = findLinkTab(plugin, options);
		const picked = await pickFor(plugin, options);
		if (picked === null) {
			linkTab?.detach();
			// Callers open whatever they get and show any error to the user, so
			// the only quiet way to cancel is to never answer them.
			return new Promise<TFile>(() => {});
		}
		const file = await create();
		plugin.watcher.ignore(file);
		if (picked !== 'blank') {
			await plugin.report(() => plugin.templates.applyTo(file, picked));
		}
		return file;
	};

	fileManager.createNewNote = wrapper;
	plugin.register(() => {
		enabled = false;
		// Another plugin may have wrapped it again; then ours just passes through.
		if (fileManager.createNewNote === wrapper) {
			fileManager.createNewNote = original;
		}
	});
}

/**
 * A link that opens in a new tab gets its tab before the note is created. If
 * the active tab is empty even though a note links here, it is that tab.
 */
function findLinkTab(
	plugin: SimpleTemplatePlugin,
	{ sourcePath, name }: NewNoteOptions,
): WorkspaceLeaf | null {
	if (!sourcePath || !name) return null;
	const leaf = plugin.app.workspace.getMostRecentLeaf();
	return leaf?.view.getViewType() === 'empty' ? leaf : null;
}

async function pickFor(
	plugin: SimpleTemplatePlugin,
	{ sourcePath = '', parent, name = '' }: NewNoteOptions,
): Promise<PickResult> {
	let folder = parent?.path ?? '';
	if (!parent && !name.includes('/')) {
		folder = plugin.app.fileManager.getNewFileParent(sourcePath, name).path;
	}
	const fileName = (name || 'Untitled').replace(/\.md$/, '');
	const path = normalizePath(`${folder}/${fileName}.md`);
	return plugin.templates.pickForPath(path, 'create');
}
