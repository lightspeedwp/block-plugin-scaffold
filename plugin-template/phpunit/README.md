# {{name}} - PHP Unit Test Directory

This directory contains all PHP unit tests for the {{name}} plugin.

## Directory Structure

```
phpunit/
├── tests/                    # PHPUnit test files
│   ├── test-example-{{slug}}.php.mustache
│   ├── TestCase.php         # Base test case class
│   ├── CoreTest.php         # Core functionality tests
│   ├── HelperFunctionsTest.php
│   └── ...
├── bootstrap.php            # PHPUnit bootstrap configuration
├── phpstan-bootstrap.php    # PHPStan configuration
├── phpunit.xml.dist         # PHPUnit configuration (root level)
└── README.md                # This file
```

## Configuration Files

### `phpunit.xml.dist`
Main PHPUnit configuration located in the project root. Defines:
- Test directories
- Bootstrap files
- Coverage settings
- Logging options
- Test suite configuration

### `bootstrap.php`
Initializes test environment:
- Loads WordPress testing library
- Loads dependencies (Composer autoloader)
- Sets up WordPress test database
- Initializes test utilities

### `phpstan-bootstrap.php`
PHPStan static analysis configuration for type checking PHP code.

## Running Tests

```bash
# Run all PHP tests
composer run test

# Run with verbose output
composer run test -- --verbose

# Run specific test file
composer run test -- phpunit/tests/TestCase.php

# Run tests matching pattern
composer run test -- --filter "test_"

# Run with detailed output
composer run test -- --verbose --testdox
```

## Writing PHP Tests

### Test File Structure

```php
<?php
namespace {{namespace}}\Tests;

use Brain\Monkey;
use Brain\Monkey\Actions;
use Brain\Monkey\Filters;
use PHPUnit\Framework\TestCase;

class MyFeatureTest extends TestCase {
  
  protected function setUp(): void {
    parent::setUp();
    Monkey::setUp();
  }

  protected function tearDown(): void {
    Monkey::tearDown();
    parent::tearDown();
  }

  public function test_something(): void {
    // Arrange
    $input = 'value';
    
    // Act
    $result = my_function( $input );
    
    // Assert
    $this->assertEquals( 'expected', $result );
  }
}
```

### Naming Conventions

- **Test files:** `test-{feature}.php`
  - ✅ `test-block-registration.php`
  - ✅ `test-rest-endpoints.php`
  - ✅ `test-hooks.php`
  - ❌ `test.php` (too generic)

- **Test methods:** `test_{what_is_being_tested}`
  - ✅ `test_hook_fires_on_init()`
  - ✅ `test_filter_modifies_data()`
  - ✅ `test_custom_post_type_registered()`
  - ❌ `test()` (too generic)
  - ❌ `test_1()` (not descriptive)

- **Test classes:** `{Feature}Test`
  - ✅ `BlockRegistrationTest`
  - ✅ `RestEndpointsTest`
  - ✅ `HooksTest`

### Common Test Patterns

**Testing Hook Registration:**
```php
public function test_action_hook_fires(): void {
  $callback = function() { return 'called'; };
  
  Actions\expectAdded( 'init' )
    ->once()
    ->with( $callback );
    
  do_action( 'init', $callback );
  $this->assertTrue( true );
}
```

**Testing Filters:**
```php
public function test_filter_modifies_value(): void {
  $original = 'original';
  $filtered = 'filtered';
  
  Filters\expectApplied( 'my_filter' )
    ->once()
    ->with( $original );
    
  $result = apply_filters( 'my_filter', $original );
  $this->assertEquals( $original, $result );
}
```

**Testing Functions:**
```php
public function test_utility_function(): void {
  Monkey\Functions\expect( 'sanitize_text_field' )
    ->andReturnUsing( function( $str ) {
      return strip_tags( (string) $str );
    } );
    
  $result = sanitize_text_field( '<b>test</b>' );
  $this->assertEquals( 'test', $result );
}
```

**Testing Custom Post Types:**
```php
public function test_custom_post_type_registered(): void {
  Monkey\Functions\expect( 'register_post_type' )
    ->once()
    ->with( 'my_cpt', \Mockery::any() )
    ->andReturn( \Mockery::mock( 'WP_Post_Type' ) );
    
  $cpt = register_post_type( 'my_cpt', [ 'public' => true ] );
  $this->assertNotNull( $cpt );
}
```

**Testing REST Endpoints:**
```php
public function test_rest_route_registered(): void {
  Monkey\Functions\expect( 'register_rest_route' )
    ->once()
    ->with( 'namespace/v1', '/endpoint', \Mockery::any() )
    ->andReturn( true );
    
  $result = register_rest_route( 'namespace/v1', '/endpoint', [] );
  $this->assertTrue( $result );
}
```

**Testing User Capabilities:**
```php
public function test_user_capability_check(): void {
  Monkey\Functions\expect( 'current_user_can' )
    ->andReturn( true );
    
  $can_edit = current_user_can( 'edit_posts' );
  $this->assertTrue( $can_edit );
}
```

## Brain Monkey Mocking

This project uses [Brain Monkey](https://brain-wp.github.io/BrainMonkey/) for mocking WordPress functions without needing a full WordPress installation.

### Common Mocking Patterns

**Mock a function return value:**
```php
Monkey\Functions\expect( 'get_option' )
  ->andReturn( 'value' );
```

**Mock a function with side effect:**
```php
Monkey\Functions\expect( 'esc_html' )
  ->andReturnUsing( function( $text ) {
    return htmlspecialchars( $text );
  } );
```

**Mock an action/hook:**
```php
Actions\expectAdded( 'init' )->once();
```

**Mock a filter:**
```php
Filters\expectApplied( 'the_content' )
  ->once()
  ->with( \Mockery::type( 'string' ) );
```

**Clean up mocks:**
```php
protected function tearDown(): void {
  Monkey::tearDown();
  parent::tearDown();
}
```

## Base Test Class

Extend `TestCase` for all tests:

```php
namespace {{namespace}}\Tests;

use PHPUnit\Framework\TestCase;

class MyTest extends TestCase {
  // Your test methods
}
```

The base `TestCase` class provides:
- Common assertions
- Setup/teardown hooks
- WordPress function mocks
- Helper methods

## Best Practices

1. **Test one thing per test**
   - Single responsibility
   - Clear failure messages

2. **Use descriptive test names**
   - Should describe what is being tested
   - Should describe expected behavior

3. **Mock WordPress functions**
   - Don't depend on actual WordPress installation
   - Makes tests fast and reliable
   - Use Brain Monkey for mocking

4. **Test edge cases**
   - Null/empty values
   - Invalid input
   - Boundary conditions
   - Error states

5. **Keep tests isolated**
   - Don't depend on test execution order
   - Each test should be independent
   - Clean up in tearDown()

6. **Use meaningful assertions**
   - `$this->assertEquals()` - compare values
   - `$this->assertTrue()` - check boolean
   - `$this->assertNull()` - check null
   - `$this->assertInstanceOf()` - check type

## Linting and Static Analysis

**PHP Linting:**
```bash
composer run lint              # WordPress Coding Standards
composer run lint:fix          # Auto-fix issues
```

**PHPStan Static Analysis:**
```bash
composer run phpstan           # Run static analysis
composer run phpstan:baseline  # Update baseline
```

## Debugging Tests

```bash
# Run with verbose output
composer run test -- --verbose

# Run with detailed output format
composer run test -- --testdox

# Run specific test
composer run test -- --filter "test_my_function"

# Run with debugging info
composer run test -- --debug

# Stop on first failure
composer run test -- --stop-on-failure
```

## Coverage Reports

Generate test coverage reports:

```bash
# Generate coverage (requires xdebug/pcov)
composer run test -- --coverage-html coverage/

# View HTML report
open coverage/index.html
```

**Coverage Thresholds:**
- Branches: ≥70%
- Functions: ≥80%
- Lines: ≥80%

## Continuous Integration

PHP tests run automatically on:
- Pull requests
- Commits to main/develop
- Manual workflow dispatch (if configured)

See `.github/workflows/` for CI configuration.

## Related Documentation

- [TESTING.md](../TESTING.md.mustache) - Comprehensive testing guide
- [INTEGRATION-CHECKLIST.md](../INTEGRATION-CHECKLIST.md.mustache) - Setup checklist
- [Brain Monkey Documentation](https://brain-wp.github.io/BrainMonkey/)
- [PHPUnit Documentation](https://phpunit.de/documentation.html)
- [WordPress Coding Standards](https://developer.wordpress.org/coding-standards/wordpress-coding-standards/php/)
- [PHPStan Documentation](https://phpstan.org/documentation/getting-started)

## Troubleshooting

**Tests won't run:**
- Check PHP version: `php --version` (should be {{min_php_version}}+)
- Update dependencies: `composer update`
- Check Brain Monkey is installed: `composer show | grep brain/monkey`

**Slow tests:**
- Tests should be fast (use mocks, not real database)
- If slow, check for unneeded setup
- Profile tests to find bottlenecks

**Mock not working:**
- Ensure mock is set up before function call
- Check function name matches WordPress function
- Use `Monkey::tearDown()` in tearDown()

## Questions?

Refer to Brain Monkey docs or PHPUnit docs. Update this README as needed for your plugin.
