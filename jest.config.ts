import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const customConfig = {
  coverageProvider: 'v8' as const,
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'lib/**/*.{ts,tsx}',
    'hooks/**/*.{ts,tsx}',
    'context/**/*.{ts,tsx}',
    '!**/*.d.ts',
  ],
}

const jestConfig = createJestConfig(customConfig)

const config = async () => {
  const resolved = await jestConfig()
  resolved.moduleNameMapper = {
    '\\.svg$': '<rootDir>/__mocks__/svgMock.js',
    ...resolved.moduleNameMapper,
  }
  return resolved
}

export default config
