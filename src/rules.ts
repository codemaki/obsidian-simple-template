/** What to do with a new note. `ask` shows the template picker. */
export type TemplateChoice =
	| { type: 'skip' }
	| { type: 'ask' }
	| { type: 'template'; path: string };

export interface FolderRule {
	folder: string;
	/** Path of the template. Empty means "ask every time". */
	template: string;
}

export interface SimpleTemplateSettings {
	templateFolder: string;
	mode: 'picker' | 'fixed';
	defaultTemplate: string;
	folderRules: FolderRule[];
	excludedFolders: string[];
}

export function isInFolder(path: string, folder: string): boolean {
	return folder !== '' && path.startsWith(folder + '/');
}

function toChoice(template: string): TemplateChoice {
	return template ? { type: 'template', path: template } : { type: 'ask' };
}

/**
 * Finds what applies to a note from its folder alone, or `null` when no folder
 * setting covers it. The deepest matching folder wins, and an exclusion beats
 * a rule for the same folder. Templates themselves are always left alone.
 */
export function matchFolder(
	path: string,
	settings: SimpleTemplateSettings,
): TemplateChoice | null {
	if (isInFolder(path, settings.templateFolder)) return { type: 'skip' };

	let best: TemplateChoice | null = null;
	let depth = -1;
	for (const folder of settings.excludedFolders) {
		if (isInFolder(path, folder) && folder.length > depth) {
			best = { type: 'skip' };
			depth = folder.length;
		}
	}
	for (const rule of settings.folderRules) {
		if (isInFolder(path, rule.folder) && rule.folder.length > depth) {
			best = toChoice(rule.template);
			depth = rule.folder.length;
		}
	}
	return best;
}

export function defaultChoice(
	settings: SimpleTemplateSettings,
): TemplateChoice {
	return settings.mode === 'fixed'
		? toChoice(settings.defaultTemplate)
		: { type: 'ask' };
}
