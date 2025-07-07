module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/lib/logger$': '<rootDir>/src/lib/__mocks__/logger.ts',
    '^\\.\\/lib\\/logger$': '<rootDir>/src/lib/__mocks__/logger.ts',
    'src/lib/logger': '<rootDir>/src/lib/__mocks__/logger.ts',
    '^@/integrations/supabase/client$': '<rootDir>/src/integrations/supabase/__mocks__/client.ts',
    '^src/integrations/supabase/client$': '<rootDir>/src/integrations/supabase/__mocks__/client.ts',
    '^(.*)integrations/supabase/client$': '<rootDir>/src/integrations/supabase/__mocks__/client.ts',
    '^@/images/.*\\.(png|jpg|jpeg|gif|svg)$': '<rootDir>/src/test/__mocks__/fileMock.js',
    '\\.(png|jpg|jpeg|gif|svg)$': '<rootDir>/src/test/__mocks__/fileMock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^antd/dist/reset\\.css$': 'identity-obj-proxy',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  setupFilesAfterEnv: ['<rootDir>/src/test/setup.ts'],
  coveragePathIgnorePatterns: ['/node_modules/', '/dist/'],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  moduleDirectories: ['node_modules', '<rootDir>/src'],
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.app.json',
      },
    ],
  },
};
