module.exports = {
  preset: "jest-preset-angular",
  setupFilesAfterEnv: ["<rootDir>/setup-jest.ts"],
  testPathIgnorePatterns: ["/node_modules/", "/dist/"],
  coverageDirectory: "coverage",
  collectCoverageFrom: [
    "src/app/services/**/*.ts",
    "src/app/guards/**/*.ts",
    "src/app/interceptors/**/*.ts",
    "src/app/pages/**/*.ts",
    "!src/app/pages/dashboard/**",
    "!src/app/**/*.spec.ts",
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  moduleNameMapper: {
    "@app/(.*)": "<rootDir>/src/app/$1",
    "@environments/(.*)": "<rootDir>/src/environments/$1",
  },
};
