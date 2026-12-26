# {{name}} - JavaScript Test Directory Structure

This directory contains all JavaScript test files for the {{name}} plugin, organized by test type.

## Directory Structure

```
tests/
├── js/                    # JavaScript unit tests (Vitest)
│   ├── example-{{slug}}.test.js.mustache
│   ├── components/        # Component tests
│   │   └── ...
│   ├── utils/            # Utility function tests
│   │   └── ...
│   ├── setup.js          # Vitest setup file
│   └── wp-runner.test.js # WordPress runner tests
├── e2e/                   # End-to-end tests (Playwright)
│   ├── example-{{slug}}.spec.js.mustache
│   ├── blocks.spec.js     # Block rendering tests
│   ├── editor-blocks.spec.js.mustache
│   ├── accessibility.spec.js
│   └── ...
├── __mocks__/            # Mock implementations
│   └── ...
└── README.md.mustache     # This file (template version)
```

## Test Types

### JavaScript Unit Tests (`tests/js/`)

**Purpose:** Test individual JavaScript functions, utilities, React components, and hooks in isolation using Vitest.

**Framework:** [Vitest](https://vitest.dev/)  
**Environment:** jsdom (browser-like DOM)  
**Test Files:** `*.test.js`  
**Configuration:** `vitest.config.mjs` in project root

**Key Directories:**
- `components/` - React component tests
- `utils/` - Utility function tests
- `hooks/` - React hook tests
- Root level - Global setup and example tests

**Running Tests:**
```bash
npm run test                  # Run all tests once
npm run test:unit            # Run all unit tests once
npm run test:unit:watch      # Watch mode (re-run on changes)
npm run test:unit:coverage   # Generate coverage report
npm run test:unit:ui         # Interactive UI dashboard
```

**Coverage Requirements:**
- Branches: ≥70%
- Statements: ≥80%
- Functions: ≥80%
- Lines: ≥80%

### End-to-End Tests (`tests/e2e/`)

**Purpose:** Test the entire plugin in a real WordPress environment using Playwright.

**Framework:** [Playwright](https://playwright.dev/) via `@wordpress/e2e-test-utils-playwright`  
**Environment:** Real WordPress (via wp-env)  
**Test Files:** `*.spec.js`  
**Configuration:** `playwright.config.js` in project root

**Key Files:**
- `example-{{slug}}.spec.js.mustache` - Example E2E test suite template
- `blocks.spec.js` - Block insertion and rendering tests
- `editor-blocks.spec.js.mustache` - Block editor integration tests
- `accessibility.spec.js` - WCAG compliance tests
- Other `*.spec.js` files for specific features

**Running Tests:**
```bash
npm run env:start             # Start WordPress environment
npm run test:e2e              # Run all E2E tests
npm run test:e2e -- --debug   # Run with debug output
npm run test:e2e -- --headed  # Run in headed mode (see browser)
```

**Prerequisites:**
- WordPress environment must be running (`npm run env:start`)
- Database should be reset between test runs
- Tests run against actual WordPress installation

## Mock Utilities (`tests/__mocks__/`)

Custom mock implementations for testing:

- WordPress function mocks
- Block registry mocks
- Editor state mocks
- React component mocks
- Other plugin-specific mocks

## Setup Files

### `tests/js/setup.js`
Vitest setup file for:
- Setting up global test environment
- Configuring DOM matchers
- Initializing WordPress mocks
- Setting up common fixtures

## Writing Tests

### Naming Conventions

- **Unit tests:** Describe what is being tested
  - ✅ `button-component.test.js`
  - ✅ `utility-functions.test.js`
  - ✅ `custom-hook.test.js`
  - ❌ `test.js` (too generic)
  - ❌ `helpers.test.js` (too broad)

- **E2E tests:** Describe the user workflow or feature
  - ✅ `block-insertion.spec.js`
  - ✅ `editor-accessibility.spec.js`
  - ❌ `test.spec.js` (too generic)
  - ❌ `feature.spec.js` (too broad)

- **Test Cases:** Use descriptive names
  - ✅ `should insert block into post and render correctly`
  - ✅ `should update block attributes in inspector`
  - ❌ `should work`
  - ❌ `test 1`

### Test Structure (Arrange-Act-Assert)

```javascript
test( 'should do something specific', async () => {
  // Arrange: Set up test data and environment
  const input = 'test value';

  // Act: Execute the code being tested
  const result = myFunction( input );

  // Assert: Verify the result
  expect( result ).toBe( 'expected value' );
} );
```

### Common Patterns

**Testing React Components:**
```javascript
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import MyComponent from './MyComponent';

test( 'button click updates text', async () => {
  render( <MyComponent /> );
  
  const button = screen.getByRole( 'button', { name: /click me/i } );
  await userEvent.click( button );
  
  expect( screen.getByText( /clicked/i ) ).toBeInTheDocument();
} );
```

**Setup/Teardown:**
```javascript
describe( 'Feature', () => {
  beforeEach( () => {
    // Run before each test
    document.body.innerHTML = '';
  } );

  afterEach( () => {
    // Run after each test
    vi.clearAllMocks();
  } );
} );
```

**Mocking Functions:**
```javascript
import { vi } from 'vitest';

const mockFn = vi.fn();
mockFn.mockReturnValue( 'mocked' );
mockFn.mockImplementation( ( x ) => x * 2 );
mockFn.mockResolvedValue( { data: [] } );
```

**Testing Async Code:**
```javascript
test( 'fetches data', async () => {
  const promise = Promise.resolve( { data: 'test' } );
  
  await expect( promise ).resolves.toEqual( { data: 'test' } );
} );
```

## Best Practices

1. **One assertion per test** (or logically related assertions)
   - Makes tests easier to understand and debug
   - Clearer failure messages

2. **Test behavior, not implementation**
   - Test what the code does, not how it does it
   - Makes refactoring easier

3. **Use descriptive test names**
   - Should read like documentation
   - Should explain what is being tested and expected result

4. **Keep tests isolated**
   - Don't depend on other tests running first
   - Each test should set up its own data

5. **Mock external dependencies**
   - API calls
   - WordPress functions
   - Browser APIs (when appropriate)

6. **Test edge cases**
   - Null/undefined values
   - Empty strings/arrays
   - Invalid input
   - Boundary conditions

7. **Avoid test duplication**
   - Use beforeEach/afterEach for setup
   - Use test.each for parameterized tests
   - Create test utilities for repeated patterns

8. **Use semantic queries**
   - Prefer `getByRole` over `getByTestId`
   - Use `getByLabelText` for form inputs
   - Mirror how users interact with the app

## Debugging Tests

### Unit Tests

```bash
# Run with verbose output
npm run test:unit -- --reporter=verbose

# Run only failing tests
npm run test:unit -- --run --reporter=verbose

# Debug in browser
npm run test:unit:ui

# Run specific test file
npm run test:unit tests/js/button-component.test.js

# Run tests matching pattern
npm run test:unit -- -t "button"
```

### E2E Tests

```bash
# Run with debug output
npm run test:e2e -- --debug

# Run specific test file
npm run test:e2e tests/e2e/blocks.spec.js

# Run in headed mode (see browser)
npm run test:e2e -- --headed

# Generate trace file for debugging
npm run test:e2e -- --trace on

# Run single test
npm run test:e2e -- -g "should insert block"
```

## Test Coverage

Generate coverage reports to see what code is tested:

```bash
# Generate coverage report
npm run test:unit:coverage

# View HTML report
open coverage/index.html

# View coverage in terminal
npm run test:unit:coverage -- --reporter=text-summary
```

Coverage thresholds are enforced in `vitest.config.mjs`. Adjust thresholds only if necessary.

## Continuous Integration

Tests run automatically on:
- Pull requests
- Commits to main/develop
- Manual workflow dispatch (if configured)

See `.github/workflows/` for CI configuration.

## PHP Tests

PHP unit tests are located in the `phpunit/` directory at the project root. See `phpunit/README.md` or the main project documentation for PHP testing details.

## Related Documentation

- [TESTING.md](../TESTING.md.mustache) - Comprehensive testing guide
- [INTEGRATION-CHECKLIST.md](../INTEGRATION-CHECKLIST.md.mustache) - Setup checklist
- [vitest.config.mjs](../../vitest.config.mjs) - Unit test configuration
- [playwright.config.js](../../playwright.config.js) - E2E test configuration
- [../phpunit/](../phpunit/) - PHP test directory
- [Vitest Docs](https://vitest.dev/)
- [Playwright Docs](https://playwright.dev/)
- [Testing Library Docs](https://testing-library.com/)
- [WordPress E2E Testing Utils](https://github.com/WordPress/gutenberg/tree/trunk/packages/e2e-test-utils-playwright)

## Questions?

Refer to the testing guides or project documentation. Update this README as needed for your plugin.
