// Minimal ambient types to satisfy the linter until packages are installed
declare module '@sentry/react' {
	export type SeverityLevel = 'fatal' | 'error' | 'warning' | 'log' | 'info' | 'debug';
	export function init(options: unknown): void;
	export function captureException(error: unknown, scopeCallback?: unknown): string;
	export function captureMessage(message: string, scopeCallback?: unknown): string;
	const _default: unknown;
	export default _default;
}


