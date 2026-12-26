# Test Mocks

This directory contains Jest/Vitest mocks for static assets and utilities.

## Files

- `fileMock.js` - Mock for file imports (images, fonts, etc.)
- `styleMock.js` - Mock for CSS/SCSS imports
- `verify-mocks.js` - Verification script for mocks
- `verify-mocks.test.js` - Tests for mock verification

## Usage

These mocks are configured in `vitest.config.mjs` and handle:

- CSS/SCSS imports (returns empty object)
- Image/font imports (returns filename string)
- Other static asset imports

## Verification

Run mock verification:

```bash
npm run test:mocks          # or via test:unit
```

This ensures all mocks are properly configured and functional.

## Adding New Mocks

When adding a new mock:

1. Create a new file in this directory (e.g., `svgMock.js`)
2. Update `vitest.config.mjs` to include the new mock
3. Add documentation in this README

Example mock:

```javascript
// svgMock.js
export default 'svg-mock';
```

Configuration in `vitest.config.mjs`:

```javascript
alias: {
  '\\.(svg)$': '<rootDir>/tests/__mocks__/svgMock.js',
}
```
