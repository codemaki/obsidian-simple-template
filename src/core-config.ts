import { App, moment, Vault } from 'obsidian';
import { isInFolder } from './rules';

/** Reads the settings file of a core plugin, or `{}` when there is none. */
async function readCoreConfig(
	app: App,
	id: string,
): Promise<Record<string, unknown>> {
	const path = `${app.vault.configDir}/${id}.json`;
	try {
		if (!(await app.vault.adapter.exists(path))) return {};
		const data: unknown = JSON.parse(await app.vault.adapter.read(path));
		return data && typeof data === 'object'
			? (data as Record<string, unknown>)
			: {};
	} catch (error) {
		console.error(`Simple Template: could not read ${path}`, error);
		return {};
	}
}

function str(value: unknown, fallback: string): string {
	return typeof value === 'string' && value ? value : fallback;
}

/** The folder and formats set in the Templates core plugin. */
export async function readTemplatesConfig(app: App) {
	const config = await readCoreConfig(app, 'templates');
	return {
		folder: str(config.folder, '').replace(/^\/+|\/+$/g, ''),
		dateFormat: str(config.dateFormat, 'YYYY-MM-DD'),
		timeFormat: str(config.timeFormat, 'HH:mm'),
	};
}

/** Whether a path is where the Daily notes core plugin puts its notes. */
export async function isDailyNotePath(app: App, path: string) {
	const config = await readCoreConfig(app, 'daily-notes');
	const folder =
		str(config.folder, '').replace(/^\/+|\/+$/g, '') ||
		app.fileManager.getNewFileParent('').path.replace(/^\/$/, '');
	if (folder && !isInFolder(path, folder)) return false;

	const name = path
		.slice(folder ? folder.length + 1 : 0)
		.replace(/\.md$/, '');
	return moment(name, str(config.format, 'YYYY-MM-DD'), true).isValid();
}

/**
 * The template set in **Files and links → Default template for new notes**
 * (Obsidian 1.16+). There is no public API for it, so a missing method or
 * value simply reads as "not set".
 */
export function getCoreDefaultTemplate(app: App): string {
	const vault = app.vault as Vault & { getConfig?: (key: string) => unknown };
	return str(vault.getConfig?.('newFileTemplate'), '');
}
