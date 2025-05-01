import HyperDX from '@hyperdx/browser';
import type { Logger } from '../types/ILogger';

type AttributeValue = string | number | boolean | null | undefined;
type Context = Record<string, AttributeValue>;

export class HyperDXLogger implements Logger {
  private isInitialized = false;

  constructor(
    private readonly config: {
      apiKey: string;
      service: string;
      environment: string;
      userContext?: {
        userId?: string;
        userEmail?: string;
      };
      version?: string;
    }
  ) {
    this.init();
  }

  private init(): void {
    const { apiKey, service, environment, userContext, version } = this.config;

    if (!apiKey || !['production', 'staging', 'development'].includes(environment)) {
      console.warn('[Logger] Invalid API key or environment – skipping init');
      return;
    }

    HyperDX.init({
      apiKey,
      service,
      consoleCapture: true,
      advancedNetworkCapture: true,
    });

    HyperDX.setGlobalAttributes({
      environment,
      version: version ?? 'unknown',
      ...userContext,
    });

    this.isInitialized = true;
  }

  info(message: string, context: Context = {}) {
    if (this.isInitialized) {
      HyperDX.addAction(`INFO: ${message}`, context);
    }
  }

  debug(message: string, context: Context = {}) {
    if (this.isInitialized) {
      HyperDX.addAction(`DEBUG: ${message}`, context);
    }
  }

  error(message: string, context: Context = {}) {
    if (this.isInitialized) {
      HyperDX.addAction(`ERROR: ${message}`, context);
    }
  }

  action(name: string, context: Context = {}) {
    if (this.isInitialized) {
      HyperDX.addAction(name, context);
    }
  }
}
