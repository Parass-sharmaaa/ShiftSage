import { HyperDXLogger } from './HyperDXLogger';
import type { Logger } from '../types/ILogger';

const logger: Logger = new HyperDXLogger({
  apiKey: "19783f20-b9bf-41ea-b7d8-2579c5cd282d",
  service: "ShiftSage App",
  environment: "development",
  userContext: {
    userId: 'johndoe',
    userEmail: 'john.doe@example.com',
  },
  version: import.meta.env.VITE_APP_VERSION ?? '1.0.0',
});

export default logger;
