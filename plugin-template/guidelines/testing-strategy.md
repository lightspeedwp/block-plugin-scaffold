# Testing Strategy

{{name}} uses a layered testing approach to catch bugs at the right level, from units to full integration. The `test` skill (`.agents/skills/test/SKILL.md`) describes how to run all tests.

## Test Layers

| Layer | Tool | Location | Covers | Speed |
| --- | --- | --- | --- | --- |
| **JavaScript unit** | Vitest, Testing Library | `test/unit/` | Utilities, hooks and components in isolation | Fast |
| **PHP unit** | PHPUnit, Brain Monkey | `phpunit/` | Classes, helpers and hooks with WordPress functions stubbed | Fast |
| **End-to-end** | Playwright, wp-env | `test/e2e/` | Blocks in the editor and on the front end, in a real WordPress | Slower |
| **Static** | ESLint, Stylelint, PHPCS, PHPStan, Ajv | Via `npm run lint` and `composer run lint` | Code standards, types and schema validation | Instant |
| **Accessibility** | axe-core (in e2e) | `test/e2e/accessibility.spec.js` | WCAG 2.2 AA compliance, keyboard, screen reader output | With e2e |

## Running Tests

```bash
# JavaScript unit tests
npm run test:unit

# JavaScript unit tests in watch mode
npm run test:unit -- --watch

# Generate coverage report
npm run test:unit -- --coverage

# PHP unit tests
composer run test

# End-to-end tests (requires wp-env running)
npm run env:start
npm run test:e2e

# Run only accessibility tests
npm run test:e2e -- test/e2e/accessibility.spec.js

# Linting and static analysis
npm run lint
composer run lint
composer run phpstan
```

## Coverage Standards

### JavaScript

- Minimum 80% statement coverage for files in `src/`.
- Minimum 70% branch coverage (the hardest threshold; focus on important branches).
- Minimum 80% function coverage.
- Run `npm run test:unit -- --coverage` to see the report. The CI workflow enforces these thresholds.

### PHP

- Every public method in `inc/` classes should have unit tests.
- Test what the method does and what happens when dependencies are missing.
- Coverage thresholds are checked but not enforced; aim for 70%+ on all classes, higher on hooks and filters.

### End-to-End

- Every block in `src/blocks/` should have at least one e2e test that:
  - Inserts the block in the editor.
  - Saves the post and verifies it renders on the front end.
  - Passes the accessibility scan.
- Features like sliders, carousels or tabs that interact with the keyboard or mouse should have tests that exercise those flows.

## What to Test

For each change, write tests that cover:

- **Expected behaviour**: the happy path and edge cases.
- **Empty, missing or invalid input**: what happens with `null`, `undefined`, empty strings, wrong types.
- **Error states the user sees**: if validation fails or a dependency is missing, what does the user experience?
- **Security**: for PHP that outputs or saves data, test escaping and nonce/capability checks.
- **Accessibility**: for interactive components, test keyboard navigation, focus management and screen reader announcements.
- **Performance**: for hooks that run on every page load, consider benchmarking with large datasets.

## Writing Tests

### JavaScript Tests

```javascript
// Good: test behaviour, not implementation
it('calls onSelect when an option is clicked', () => {
  render(<Select options={['A', 'B']} onSelect={jest.fn()} />);
  fireEvent.click(screen.getByRole('option', { name: /B/ }));
  expect(onSelect).toHaveBeenCalledWith('B');
});

// Avoid: testing internal state or implementation details
it('sets state.selected to "B"', () => {
  // Don't assert on instance state; assert on user-visible output
});
```

**Testing Library queries**, in order of preference:
1. `getByRole()` — query by ARIA role (button, link, heading, etc.).
2. `getByLabelText()` — query form fields by their label.
3. `getByPlaceholderText()` — query input fields by placeholder.
4. `getByText()` — query by text content.
5. `getByTestId()` — query by data-testid as a last resort.

**Avoid:**
- Querying by CSS class name (too implementation-specific).
- Asserting on internal state or React internals.
- Mocking event listeners (use fireEvent or userEvent instead).

### PHPUnit Tests

```php
// Good: test public behaviour, with mocks for external services
public function test_get_posts_returns_array_of_posts() {
  $result = \{{namespace}}\MyClass::get_posts( [ 'per_page' => 5 ] );
  $this->assertIsArray( $result );
  $this->assertCount( 5, $result );
}

// Good: test what happens when a dependency is missing
public function test_get_posts_returns_empty_when_scf_is_inactive() {
  // Stub is_plugin_active() to return false
  Monkey\Functions\when( 'is_plugin_active' )->justReturn( false );
  $result = \{{namespace}}\MyClass::get_posts( [] );
  $this->assertEmpty( $result );
}
```

Use Brain Monkey to stub WordPress functions; do not set up a database or install WordPress.

### End-to-End Tests

```javascript
// Good: test the user's journey, not CSS or implementation
it('inserts the slider block and renders with controls', async () => {
  await page.goto( wp.e2e.baseUrl );
  await openBlockInserter();
  await selectBlock( '{{slug}}/slider' );
  
  // Wait for the block to appear on the front end
  const frontendPage = await browser.newPage();
  await frontendPage.goto( wp.e2e.baseUrl + '/test-post/' );
  const slider = await frontendPage.$( '[data-block="{{slug}}/slider"]' );
  
  expect( slider ).toBeTruthy();
});
```

Each test:
- Sets up its own test data (or uses fixtures).
- Cleans up after itself (deletes posts, users, etc. it created).
- Runs independently and can run in any order.
- Does not rely on other tests or shared state.

## Test Organization

```
test/
├── unit/
│   ├── utils/
│   │   ├── format-price.spec.js
│   │   └── validate-email.spec.js
│   ├── hooks/
│   │   └── useBlockAttributes.spec.js
│   └── components/
│       └── SelectField.spec.jsx
├── e2e/
│   ├── blocks/
│   │   ├── slider.spec.js
│   │   └── carousel.spec.js
│   └── accessibility.spec.js
└── fixtures/
    └── sample-posts.json
phpunit/
├── classes/
│   └── DataStoreTest.php
└── HelpersTest.php
```

Keep tests next to the code they test, in the same style as existing tests. If you are unsure, follow the pattern in the most similar file.

## Accessibility Testing

The end-to-end suite includes an accessibility test (`test/e2e/accessibility.spec.js`) that runs axe-core against every block at mobile, tablet and desktop widths. Automated checks find ~30% of accessibility issues; go through `guidelines/accessibility-checklist.md` for every block change.

## Skipped and Broken Tests

A test that fails for a reason outside the change—a flaky environment, a missing fixture, a timing issue—is reported with the reason, not skipped or deleted. File an issue to track it.

## CI and Pre-Commit

- The pre-commit hook runs `npm run lint` and `composer run lint`; fix any failures before committing.
- The CI workflow (`npm run test:unit` and `composer run test`) runs on every push and PR.
- E2E tests run before a release to ensure blocks render correctly in a real WordPress.

## Resources

- [Vitest docs](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Playwright docs](https://playwright.dev/)
- [PHPUnit docs](https://phpunit.de/)
- [Brain Monkey](https://brain-monkey.readthedocs.io/)
- [axe-core accessibility rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)
