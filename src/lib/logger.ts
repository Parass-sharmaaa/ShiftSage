import { HyperDXLogger } from './HyperDXLogger';
import type { Logger } from '../types/ILogger';

// Get version safely to work with Jest
const getAppVersion = (): string => {
  // This logic uses a completely different approach for Jest vs browser environments
  if (typeof process !== 'undefined' && process.env) {
    // In Node.js environment (Jest)
    return process.env.VITE_APP_VERSION || '1.0.0';
  }
  
  try {
    // In browser environment
    // @ts-ignore - Vite-specific environment variable access
    return import.meta.env.VITE_APP_VERSION || '1.0.0';
  } catch (e) {
    return '1.0.0';
  }
};

const logger: Logger = new HyperDXLogger({
  apiKey: "19783f20-b9bf-41ea-b7d8-2579c5cd282d",
  service: "ShiftSage App",
  environment: "development",
  userContext: {
    userId: 'johndoe',
    userEmail: 'john.doe@example.com',
  },
  version: getAppVersion(),
});

export default logger;
