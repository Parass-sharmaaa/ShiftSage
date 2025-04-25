/**
 * Logger utility that only logs in development mode
 * Use this instead of console.log/error/warn to prevent logs in production
 */

// Check for development environment safely
const isDev = typeof window !== 'undefined' && 
  (window.location.hostname === 'localhost' || 
   window.location.hostname === '127.0.0.1');

// Define a more specific type for logger parameters
type LoggerParams = string | number | boolean | object | null | undefined;

export const logger = {
  log: (...args: LoggerParams[]) => {
    if (isDev) {
      console.log(...args);
    }
  },
  warn: (...args: LoggerParams[]) => {
    if (isDev) {
      console.warn(...args);
    }
  },
  error: (...args: LoggerParams[]) => {
    // Always log errors, even in production
    console.error(...args);
  },
  debug: (...args: LoggerParams[]) => {
    if (isDev) {
      console.debug(...args);
    }
  },
  info: (...args: LoggerParams[]) => {
    if (isDev) {
      console.info(...args);
    }
  },
  verbose: (...args: LoggerParams[]) => {
    if (isDev) {
      console.debug(...args); // Using debug level for verbose logging
    }
  },
};
