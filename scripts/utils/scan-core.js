/**
 * scripts/utils/scan-core.js
 *
 * Shared mustache variable scanning core for both plugin and theme scaffolds.
 * This module provides reusable logic for discovering mustache placeholders,
 * categorizing them, and building registries that track line numbers, usage
 * counts, and inferred type/format information.
 *
 * Usage:
 *   const { buildRegistry, sortVariablesAlphabetically } = require('./scan-core');
 *   const { results } = buildRegistry({ directories: [...], rootDir: '...' });
 */

const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURATION CONSTANTS
// ============================================================================

/**
 * Regex to match mustache variables: {{variable}}, {{filter.variable}}, or {{variable|filter}}.
 * GitHub Actions ${{ ... }} expressions are excluded (negative lookbehind on $).
 */
const MUSTACHE_REGEX = /(?<!\$)\{\{\s*([a-zA-Z0-9_][a-zA-Z0-9_\-|.]*)\s*\}\}/g;

/**
 * Generator's mustache filters (transform functions used as dotted names).
 * Example: {{upper.namespace}} where 'upper' is a filter.
 */
const FILTERS = ['upper', 'lower', 'pascalCase', 'camelCase', 'kebabCase', 'snakeCase', 'title'];

/**
 * File extensions to scan for mustache variables.
 */
const SCAN_EXTENSIONS = [
	'.php',
	'.js',
	'.json',
	'.md',
	'.css',
	'.scss',
	'.html',
	'.txt',
	'.yml',
	'.yaml',
];

/**
 * Directories to exclude from scanning.
 */
const EXCLUDE_DIRS = [
	'node_modules',
	'vendor',
	'dist',
	'build',
	'output-theme',
	'generated-plugins',
	'generated-theme',
	'output-plugin',
	'reports',
	'.git',
	'coverage',
	'test-results',
	'artifacts',
];

// ============================================================================
// CORE SCANNING FUNCTIONS
// ============================================================================

/**
 * Load ignore patterns from .mustacheignore file (if present).
 *
 * @param {string} rootDir - Root directory to search
 * @return {string[]} Array of ignore patterns
 */
function loadIgnorePatterns(rootDir) {
	const ignorePath = path.join(rootDir, '.mustacheignore');
	if (!fs.existsSync(ignorePath)) {
		return [];
	}

	const content = fs.readFileSync(ignorePath, 'utf8');
	return content
		.split(/\r?\n/)
		.map(line => line.trim())
		.filter(line => line && !line.startsWith('#'));
}

/**
 * Check if a path should be ignored based on patterns (simple and glob-style).
 *
 * @param {string} filePath - Path to check
 * @param {string[]} patterns - Ignore patterns
 * @return {boolean} True if path should be ignored
 */
function shouldIgnorePath(filePath, patterns) {
	if (!patterns || patterns.length === 0) {
		return false;
	}

	const normalizedPath = filePath.replace(/\\/g, '/');

	for (const pattern of patterns) {
		const normalizedPattern = pattern.replace(/\\/g, '/');

		// Directory patterns ending with /
		if (normalizedPattern.endsWith('/')) {
			if (normalizedPath.startsWith(normalizedPattern) ||
				normalizedPath.includes('/' + normalizedPattern)) {
				return true;
			}
		}

		// Glob patterns with *
		if (normalizedPattern.includes('*')) {
			let regexPattern = normalizedPattern
				.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
				.replace(/\*\*/g, '__DOUBLESTAR__')
				.replace(/\*/g, '[^/]*')
				.replace(/__DOUBLESTAR__/g, '.*');

			const regex = new RegExp('^' + regexPattern + '$');
			if (regex.test(normalizedPath)) {
				return true;
			}
		}

		// Exact match
		if (normalizedPath === normalizedPattern ||
			normalizedPath.endsWith('/' + normalizedPattern)) {
			return true;
		}
	}

	return false;
}

/**
 * Recursively scan a directory for files matching SCAN_EXTENSIONS,
 * skipping EXCLUDE_DIRS and patterns from .mustacheignore.
 *
 * @param {string} dir - Directory to scan
 * @param {string} basePath - Relative path prefix
 * @param {string[]} ignorePatterns - Patterns to ignore
 * @return {Array<{ fullPath: string, path: string, lines: string[] }>}
 */
function scanDirectory(dir, basePath = '', ignorePatterns = []) {
	let results = [];
	const entries = fs.readdirSync(dir, { withFileTypes: true });

	for (const entry of entries) {
		const entryPath = path.join(dir, entry.name);
		const relPath = path.join(basePath, entry.name);

		// Skip excluded directories and patterns
		if (EXCLUDE_DIRS.includes(entry.name) ||
			shouldIgnorePath(relPath, ignorePatterns)) {
			continue;
		}

		if (entry.isDirectory()) {
			results = results.concat(scanDirectory(entryPath, relPath, ignorePatterns));
		} else if (SCAN_EXTENSIONS.some(ext => entry.name.endsWith(ext))) {
			let lines = [];
			try {
				lines = fs.readFileSync(entryPath, 'utf8').split(/\r?\n/);
			} catch (e) {
				// Skip files that can't be read
			}
			results.push({ fullPath: entryPath, path: relPath, lines });
		}
	}

	return results;
}

/**
 * Extract the variable name from a mustache tag, stripping filters.
 *
 * Example: 'upper.namespace' → 'namespace', 'slug|upper' → 'slug'
 *
 * @param {string} tag - Tag contents
 * @return {string} Variable name
 */
function variableName(tag) {
	const [name] = tag.split('|');
	const dot = name.indexOf('.');

	if (dot > 0 && FILTERS.includes(name.slice(0, dot))) {
		return name.slice(dot + 1);
	}

	return name;
}

/**
 * Discover unique mustache placeholders in content.
 *
 * @param {string} content - File content
 * @return {string[]} Array of unique variable tags
 */
function extractVariables(content) {
	const variables = new Set();
	let match;
	MUSTACHE_REGEX.lastIndex = 0;

	while ((match = MUSTACHE_REGEX.exec(content)) !== null) {
		variables.add(match[1]);
	}

	return Array.from(variables);
}

/**
 * Count occurrences of a variable in content, respecting filters.
 *
 * @param {string} content - File content
 * @param {string} varName - Variable name to count
 * @return {number} Occurrence count
 */
function countOccurrences(content, varName) {
	const wanted = variableName(varName);
	return Array.from(content.matchAll(MUSTACHE_REGEX)).filter(
		(match) => variableName(match[1]) === wanted
	).length;
}

// ============================================================================
// TYPE & CATEGORY INFERENCE
// ============================================================================

/**
 * Infer type/format for a mustache variable based on name, usage, and file context.
 *
 * @param {string} varName - Variable name
 * @param {Array} usage - Usage context (line info)
 * @param {Array} files - Files where variable appears
 * @return {Object} { type: 'string'|'number'|'boolean'|'array'|'object', format?: string }
 */
function inferVariableType(varName, usage, files) {
	const name = varName.toLowerCase();

	// URL patterns
	if (name.endsWith('_url') || name.endsWith('_uri') || name === 'url' || name === 'uri') {
		return { type: 'string', format: 'url' };
	}

	// Email patterns
	if (name.endsWith('_email') || name === 'email') {
		return { type: 'string', format: 'email' };
	}

	// Version patterns
	if (name === 'version' || name.endsWith('_version')) {
		return { type: 'string', format: 'semver' };
	}

	// Year
	if (name === 'year') {
		return { type: 'string', format: 'year' };
	}

	// Color patterns
	if (name.endsWith('_color') || name.endsWith('_colour')) {
		return { type: 'string', format: 'color' };
	}

	// Boolean patterns
	if (name.startsWith('is_') || name.startsWith('has_')) {
		return { type: 'boolean' };
	}

	// Numeric patterns
	if (name.endsWith('_count') || name.endsWith('_number') || name === 'count' || name === 'number') {
		return { type: 'number' };
	}

	// Array patterns
	if (name.endsWith('_ids') || name.endsWith('_list') || name.endsWith('_array') || name.endsWith('_items')) {
		return { type: 'array' };
	}

	// JSON patterns
	if (name.endsWith('_json')) {
		return { type: 'object', format: 'json' };
	}

	// License (SPDX)
	if (name === 'license') {
		return { type: 'string', format: 'spdx' };
	}

	// Slug patterns
	if (name === 'slug' || name.endsWith('_slug')) {
		return { type: 'string', format: 'slug' };
	}

	// Namespace
	if (name === 'namespace') {
		return { type: 'string', format: 'namespace' };
	}

	// Author / attribution
	if (name === 'author' || name === 'author_uri') {
		return { type: 'string' };
	}

	// Default to string
	return { type: 'string' };
}

/**
 * Categorize a variable for reporting and organization.
 *
 * @param {string} varName - Variable name
 * @return {string} Category name
 */
function categorizeVariable(varName) {
	const cleanName = variableName(varName);

	if ([
		'theme_slug',
		'theme_name',
		'namespace',
		'description',
	].includes(cleanName)) {
		return 'core_identity';
	}

	if (
		cleanName.includes('author') ||
		cleanName.includes('email') ||
		cleanName === 'year'
	) {
		return 'author_contact';
	}

	if (
		cleanName.includes('version') ||
		cleanName.includes('_wp_') ||
		cleanName.includes('_php_')
	) {
		return 'versioning';
	}

	if (cleanName.includes('_url') || cleanName.includes('_uri')) {
		return 'urls';
	}

	if (cleanName.includes('license')) {
		return 'license';
	}

	if (cleanName.includes('color') || cleanName.includes('_colour')) {
		return 'design_colors';
	}

	if (
		cleanName.includes('font') ||
		cleanName.includes('line_height') ||
		cleanName.includes('weight')
	) {
		return 'design_typography';
	}

	if (
		cleanName.includes('width') ||
		cleanName.includes('spacing') ||
		cleanName.includes('size')
	) {
		return 'design_layout';
	}

	if (
		cleanName.includes('text') ||
		cleanName.includes('title') ||
		cleanName.includes('excerpt') ||
		cleanName.includes('skip_link') ||
		cleanName.includes('copyright')
	) {
		return 'content_strings';
	}

	if (cleanName.includes('image') || cleanName.includes('thumbnail')) {
		return 'images';
	}

	if (
		cleanName.includes('tags') ||
		cleanName.includes('textdomain') ||
		cleanName.includes('audience')
	) {
		return 'theme_metadata';
	}

	if (cleanName.includes('button') || cleanName.includes('border')) {
		return 'ui_components';
	}

	return 'other';
}

// ============================================================================
// REGISTRY BUILDING
// ============================================================================

/**
 * Build a complete mustache variables registry from discovered files.
 *
 * Returns both detailed variable metadata and a summary for reporting.
 * Detects variables in files but missing from registry, and vice versa.
 *
 * @param {Object} options - Configuration
 * @param {string[]} options.directories - Directories to scan (relative to rootDir)
 * @param {string} options.rootDir - Root directory for scanning
 * @param {string[]} options.ignorePatterns - Additional patterns to ignore
 * @return {Object} { results: {...}, sortedVariables: [...] }
 */
function buildRegistry(options = {}) {
	const {
		directories = ['.', 'patterns', 'parts', 'templates', 'styles', 'src', '.github', 'docs'],
		rootDir = process.cwd(),
		ignorePatterns = [],
	} = options;

	// Load patterns from .mustacheignore
	const filePatterns = loadIgnorePatterns(rootDir);
	const allPatterns = [...ignorePatterns, ...filePatterns];

	// Gather all template files
	const files = [];
	for (const dir of directories) {
		const dirPath = path.join(rootDir, dir);
		if (!fs.existsSync(dirPath)) {
			continue;
		}
		const basePath = dir === '.' ? '' : dir;
		files.push(...scanDirectory(dirPath, basePath, allPatterns));
	}

	// Initialize summary
	const summary = {
		totalFiles: files.length,
		filesWithVariables: 0,
		uniqueVariables: 0,
		totalOccurrences: 0,
	};

	const variables = {};
	const categories = {};
	const discoveredVars = new Set();

	// Process each file
	for (const file of files) {
		let content;
		try {
			content = fs.readFileSync(file.fullPath, 'utf8');
		} catch (error) {
			continue;
		}

		const discovered = extractVariables(content);
		if (!discovered.length) {
			continue;
		}

		summary.filesWithVariables++;

		// Get canonical variable names (without filters)
		const canonicalVariables = Array.from(
			new Set(discovered.map(variableName))
		);

		for (const varName of canonicalVariables) {
			discoveredVars.add(varName);

			if (!variables[varName]) {
				const category = categorizeVariable(varName);
				variables[varName] = {
					name: varName,
					category,
					files: [],
					count: 0,
					usage: [],
					type: undefined,
					format: undefined,
				};

				if (!categories[category]) {
					categories[category] = {
						variables: [],
						count: 0,
					};
				}
				categories[category].variables.push(varName);
			}

			const meta = variables[varName];

			// Track files
			if (!meta.files.includes(file.path)) {
				meta.files.push(file.path);
			}

			// Track usage: file and line numbers where variable appears
			if (file.lines && file.lines.length > 0) {
				file.lines.forEach((line, idx) => {
					let match;
					MUSTACHE_REGEX.lastIndex = 0;
					while ((match = MUSTACHE_REGEX.exec(line)) !== null) {
						const foundVar = variableName(match[1]);
						if (foundVar === varName) {
							meta.usage.push({ file: file.path, line: idx + 1 });
						}
					}
				});
			}

			// Count occurrences
			const occurrences = countOccurrences(content, varName);
			meta.count += occurrences;
			summary.totalOccurrences += occurrences;
		}
	}

	// Infer types for each variable
	for (const varName of Object.keys(variables)) {
		const meta = variables[varName];
		const { type, format } = inferVariableType(varName, meta.usage || [], meta.files || []);
		meta.type = type;
		if (format) meta.format = format;
	}

	summary.uniqueVariables = Object.keys(variables).length;

	// Update category counts
	for (const category of Object.keys(categories)) {
		categories[category].count = categories[category].variables.length;
	}

	// Sort by usage frequency
	const sortedVariables = Object.values(variables).sort((a, b) => {
		if (b.count === a.count) {
			return a.name.localeCompare(b.name);
		}
		return b.count - a.count;
	});

	// Detect mismatches with existing registry
	let registryVars = [];
	const registryPath = path.join(rootDir, 'scripts', 'mustache-variables-registry.json');
	try {
		if (fs.existsSync(registryPath)) {
			const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
			registryVars = Object.keys(registry.variables || {});
		}
	} catch (e) {
		// Ignore registry read errors
	}

	const missingInRegistry = Array.from(discoveredVars).filter((v) => !registryVars.includes(v));
	const unusedInFiles = registryVars.filter((v) => !discoveredVars.has(v));

	return {
		results: {
			summary,
			variables,
			categories,
			missingInRegistry,
			unusedInFiles,
		},
		sortedVariables,
	};
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Sort variables alphabetically, returning an ordered object.
 *
 * @param {Object} variables - Variables keyed by name
 * @return {Object} Alphabetically sorted object
 */
function sortVariablesAlphabetically(variables) {
	return Object.keys(variables)
		.sort((a, b) => a.localeCompare(b))
		.reduce((acc, key) => {
			acc[key] = variables[key];
			return acc;
		}, {});
}

/**
 * Flatten nested config objects for easy comparison with discovered variables.
 *
 * @param {Object} config - Config object
 * @param {string} prefix - Key prefix
 * @return {Object} Flattened object
 */
function flattenConfig(config, prefix = '') {
	const flattened = {};

	for (const [key, value] of Object.entries(config)) {
		const newKey = prefix ? `${prefix}_${key}` : key;

		if (value && typeof value === 'object' && !Array.isArray(value)) {
			Object.assign(flattened, flattenConfig(value, newKey));
			continue;
		}

		if (!Array.isArray(value)) {
			flattened[newKey] = value;
		}
	}

	return flattened;
}

/**
 * Check if a variable is derived/computed rather than user-provided.
 *
 * @param {string} varName - Variable name
 * @return {boolean} True if derived
 */
function isDerivedVariable(varName) {
	const derived = [
		'namespace',
		'support_url',
		'support_email',
		'security_email',
		'business_email',
		'docs_url',
		'docs_repo_url',
		'content_width_px',
		'year',
		'created_date',
		'updated_date',
	];

	return derived.includes(varName);
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
	// Constants
	MUSTACHE_REGEX,
	FILTERS,
	SCAN_EXTENSIONS,
	EXCLUDE_DIRS,

	// Scanning functions
	loadIgnorePatterns,
	shouldIgnorePath,
	scanDirectory,
	extractVariables,
	variableName,
	countOccurrences,

	// Type & categorization
	inferVariableType,
	categorizeVariable,

	// Registry building
	buildRegistry,

	// Utilities
	sortVariablesAlphabetically,
	flattenConfig,
	isDerivedVariable,
};
