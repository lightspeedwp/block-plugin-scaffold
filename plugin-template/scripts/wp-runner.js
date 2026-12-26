#!/usr/bin/env node

/**
 * Unified WP-CLI runner for WordPress Studio and standard WP-CLI
 *
 * This script automatically detects and routes WP-CLI commands to either:
 * - WordPress Studio CLI (`studio wp` or `studio`)
 * - Standard WP-CLI (`wp`)
 *
 * Usage:
 *   node scripts/wp-runner.js plugin list
 *   node scripts/wp-runner.js --env=studio plugin activate my-plugin
 *   WP_CLI_ENV=studio node scripts/wp-runner.js db export
 *
 * Environment Detection:
 *   1. Check --env flag or WP_CLI_ENV env var (explicit override)
 *   2. Auto-detect Studio if `studio` CLI is available and WordPress root is registered
 *   3. Fall back to standard `wp` CLI
 *   4. Error if neither is available
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Check if a command is available in PATH
 * @param {string} command - The command to check
 * @return {boolean} True if command is available
 */
function isCommandAvailable(command) {
	try {
		if (process.platform === 'win32') {
			execSync(`where ${command}`, { stdio: 'ignore' });
		} else {
			execSync(`command -v ${command}`, {
				shell: '/bin/bash',
				stdio: 'ignore',
			});
		}
		return true;
	} catch {
		return false;
	}
}

/**
 * Detect if WordPress root is registered with Studio
 * @param {string} cwd - Current working directory
 * @return {boolean} True if Studio recognizes this as a WordPress root
 */
function isStudioRegistered(cwd) {
	try {
		if (!isCommandAvailable('studio')) {
			return false;
		}

		// Try to get the site list from Studio
		// If the current directory is in a Studio-managed site, this succeeds
		const result = execSync('studio site list --format=json 2>/dev/null || echo "[]"', {
			cwd,
			encoding: 'utf8',
			stdio: ['pipe', 'pipe', 'ignore'],
		});

		try {
			const sites = JSON.parse(result);
			// Check if any site path matches or contains the current directory
			return sites.some((site) => {
				const sitePath = path.resolve(site.path || '');
				const currentPath = path.resolve(cwd);
				return (
					currentPath.startsWith(sitePath) ||
					sitePath.startsWith(currentPath)
				);
			});
		} catch {
			return false;
		}
	} catch {
		return false;
	}
}

/**
 * Determine which CLI to use
 * @return {{cli: string, label: string}} Object with 'cli' (studio|wp) and 'label'
 */
function detectEnvironment() {
	// 1. Check explicit overrides
	const envFlag = process.argv.find((arg) =>
		arg.startsWith('--env=')
	);
	if (envFlag) {
		const env = envFlag.split('=')[1];
		if (env === 'studio' || env === 'wp' || env === 'none') {
			return {
				cli: env === 'none' ? null : env,
				label: `--env=${env} (explicit)`,
			};
		}
	}

	const envVar = process.env.WP_CLI_ENV;
	if (envVar) {
		if (envVar === 'studio' || envVar === 'wp' || envVar === 'none') {
			return {
				cli: envVar === 'none' ? null : envVar,
				label: `WP_CLI_ENV=${envVar} (env var)`,
			};
		}
	}

	// 2. Auto-detect: Studio first, then WP-CLI
	if (isCommandAvailable('studio') && isStudioRegistered(process.cwd())) {
		return {
			cli: 'studio',
			label: 'WordPress Studio (auto-detected)',
		};
	}

	if (isCommandAvailable('wp')) {
		return {
			cli: 'wp',
			label: 'WP-CLI (auto-detected)',
		};
	}

	return {
		cli: null,
		label: 'none available',
	};
}

/**
 * Build the command to execute
 * @param {string} cli - 'studio' or 'wp'
 * @param {string[]} args - Command arguments
 * @return {string[]} The command and arguments to execute
 */
function buildCommand(cli, args) {
	if (cli === 'studio') {
		// Remove --env flag before passing to studio
		const filtered = args.filter((arg) => !arg.startsWith('--env='));
		return ['studio', 'wp', ...filtered];
	}

	// WP-CLI: remove --env flag
	const filtered = args.filter((arg) => !arg.startsWith('--env='));
	return ['wp', ...filtered];
}

/**
 * Main execution
 */
function main() {
	const args = process.argv.slice(2);

	// Handle help
	if (args.includes('--help') || args.includes('-h') || args.length === 0) {
		console.log(`
Unified WP-CLI Runner
======================

Routes WP-CLI commands to WordPress Studio or standard WP-CLI.

USAGE:
  node scripts/wp-runner.js [OPTIONS] <command> [args...]

OPTIONS:
  --env=studio             Force use of WordPress Studio CLI
  --env=wp                 Force use of standard WP-CLI
  --env=none               Show detection result, don't run command
  --help, -h               Show this help message

ENVIRONMENT VARIABLES:
  WP_CLI_ENV=studio|wp|none   Set environment (overrides auto-detection)

EXAMPLES:
  node scripts/wp-runner.js plugin list
  node scripts/wp-runner.js --env=studio plugin activate my-plugin
  WP_CLI_ENV=wp node scripts/wp-runner.js db export --result=file

DETECTION ORDER:
  1. Explicit --env flag or WP_CLI_ENV environment variable
  2. Auto-detect WordPress Studio (if installed and site registered)
  3. Fall back to WP-CLI (if installed)
  4. Error if neither available

For WordPress Studio, see: https://developer.wordpress.com/studio/
For WP-CLI, see: https://wp-cli.org/
		`);
		process.exit(0);
	}

	// Detect environment
	const env = detectEnvironment();

	// If --env=none, just report detection
	if (args.some((arg) => arg === '--env=none')) {
		console.log(
			`✓ Detected: ${env.label || 'none'}${env.cli ? ` (${env.cli})` : ''}`
		);
		process.exit(0);
	}

	// Error if no CLI available
	if (!env.cli) {
		console.error(`
❌ Error: No WordPress CLI environment detected

You need either:
  - WordPress Studio: https://developer.wordpress.com/studio/
  - WP-CLI: https://wp-cli.org/

To force a specific environment, use:
  --env=studio    Use WordPress Studio
  --env=wp        Use WP-CLI
  WP_CLI_ENV=...  Set environment variable

Detected: ${env.label}
		`);
		process.exit(1);
	}

	// Build and execute command
	const command = buildCommand(env.cli, args);
	console.log(`✓ Using ${env.label}`);

	const result = spawnSync(command[0], command.slice(1), {
		stdio: 'inherit',
		shell: false,
	});

	process.exit(result.status ?? 0);
}

if (require.main === module) {
	main();
}

module.exports = {
	isCommandAvailable,
	isStudioRegistered,
	detectEnvironment,
	buildCommand,
	main,
};
