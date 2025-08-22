declare module '@sentry/vite-plugin' {
	import type { PluginOption } from 'vite';
	export function sentryVitePlugin(options: Record<string, unknown>): PluginOption;
}


