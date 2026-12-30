export interface RenderContext {
	title: string;
	/** Formats the note's creation time with a Moment.js format. */
	formatDate: (format: string) => string;
	dateFormat: string;
	timeFormat: string;
}

/**
 * Fills in the same variables as the Templates core plugin: `{{title}}`,
 * `{{date}}`, `{{time}}`, and `{{date:FORMAT}}` or `{{time:FORMAT}}`.
 */
export function renderTemplate(raw: string, ctx: RenderContext): string {
	return raw.replace(
		/{{(?:(title)|(date|time)(?::(.*?))?)}}/gi,
		(_match, title?: string, kind?: string, format?: string) => {
			if (title) return ctx.title;
			const fallback =
				kind?.toLowerCase() === 'date' ? ctx.dateFormat : ctx.timeFormat;
			return ctx.formatDate(format || fallback);
		},
	);
}
