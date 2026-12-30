import { getLanguage } from 'obsidian';

const en = {
	untitled: 'Untitled',
	commandCreate: 'Create new note from template',
	pickerPlaceholder: 'Choose a template…',
	pickerChoose: 'to use template',
	pickerCancel: 'to keep the note blank',
	pickerCancelCreate: 'to cancel, no note is created',
	blankNote: 'Blank note',
	pickerEmpty: 'No templates found.',
	folderPlaceholder: 'Choose a folder…',
	noTemplates:
		'No templates found. Check the template folder in the Simple Template settings.',
	templateMissing: 'Template not found: ',
	failed: 'Could not apply the template: ',
	coreConflict: 'Default template is already set in Obsidian',
	coreConflictDesc:
		'New notes already start from the template in Files and links → Default template for new notes, so this plugin leaves them alone. Clear that setting to use this plugin: ',
	templateFolder: 'Template folder',
	templateFolderDesc: 'Notes in this folder and its subfolders are templates.',
	mode: 'When a new note is created',
	modeDesc: 'Applies to every blank note, unless a folder setting below covers it.',
	modePicker: 'Show template picker',
	modeFixed: 'Apply default template',
	defaultTemplate: 'Default template',
	defaultTemplateDesc: 'If empty, the template picker is shown.',
	invalidTemplate: 'Choose a note inside the template folder.',
	rules: 'Folder templates',
	rulesEmpty: 'No folder templates. Add one to use another template in a folder.',
	rulesAdd: 'Add folder',
	rulePlaceholder: 'Show template picker',
	excluded: 'Excluded folders',
	excludedEmpty: 'No excluded folders. New notes in these folders stay blank.',
};

const ko: typeof en = {
	untitled: '무제',
	commandCreate: '템플릿으로 새 노트 만들기',
	pickerPlaceholder: '템플릿을 선택하세요…',
	pickerChoose: '템플릿 사용',
	pickerCancel: '빈 노트로 두기',
	pickerCancelCreate: '취소 (노트를 만들지 않음)',
	blankNote: '빈 노트',
	pickerEmpty: '템플릿이 없습니다.',
	folderPlaceholder: '폴더를 선택하세요…',
	noTemplates:
		'템플릿이 없습니다. Simple Template 설정에서 템플릿 폴더를 확인하세요.',
	templateMissing: '템플릿을 찾을 수 없습니다: ',
	failed: '템플릿을 적용하지 못했습니다: ',
	coreConflict: 'Obsidian 기본 템플릿이 이미 설정되어 있습니다',
	coreConflictDesc:
		'파일 및 링크 설정의 "Default template for new notes"가 새 노트에 먼저 적용되므로 이 플러그인은 동작하지 않습니다. 이 플러그인을 사용하려면 해당 설정을 비우세요: ',
	templateFolder: '템플릿 폴더',
	templateFolderDesc: '이 폴더와 하위 폴더의 노트를 템플릿으로 사용합니다.',
	mode: '새 노트를 만들 때',
	modeDesc: '아래 폴더별 설정에 해당하지 않는 모든 빈 노트에 적용됩니다.',
	modePicker: '템플릿 선택 창 표시',
	modeFixed: '기본 템플릿 바로 적용',
	defaultTemplate: '기본 템플릿',
	defaultTemplateDesc: '비워 두면 템플릿 선택 창을 표시합니다.',
	invalidTemplate: '템플릿 폴더 안의 노트를 선택하세요.',
	rules: '폴더별 템플릿',
	rulesEmpty: '폴더별 템플릿이 없습니다. 폴더마다 다른 템플릿을 쓰려면 추가하세요.',
	rulesAdd: '폴더 추가',
	rulePlaceholder: '템플릿 선택 창 표시',
	excluded: '제외 폴더',
	excludedEmpty: '제외 폴더가 없습니다. 제외 폴더의 새 노트는 빈 상태로 둡니다.',
};

export function t(key: keyof typeof en): string {
	return (getLanguage() === 'ko' ? ko : en)[key];
}
