// src/lib/__mocks__/logger.ts
const mockLogger = {
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
  warn: jest.fn(), 
  log: jest.fn(), 
};

export default mockLogger; 